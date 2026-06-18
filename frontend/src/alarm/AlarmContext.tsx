import { useRouter } from "expo-router";
import * as Notifications from "expo-notifications";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { storage } from "@/src/utils/storage";

import {
  configureNotifications,
  requestNotificationPermission,
  syncScheduledNotifications,
} from "./scheduler";
import { DEFAULT_SOUND_ID } from "./sounds";
import { Alarm, AppSettings } from "./types";

const ALARMS_KEY = "alarm.list.v1";
const SETTINGS_KEY = "alarm.settings.v1";

const DEFAULT_SETTINGS: AppSettings = {
  defaultSoundId: DEFAULT_SOUND_ID,
  defaultVolume: 1,
  defaultSnoozeMinutes: 5,
  defaultVibrate: true,
};

function uid(): string {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

export function makeDefaultAlarm(settings: AppSettings): Alarm {
  const now = new Date();
  return {
    id: uid(),
    label: "",
    hour: now.getHours(),
    minute: now.getMinutes(),
    enabled: true,
    repeatDays: [],
    sound: { kind: "builtin", id: settings.defaultSoundId },
    volume: settings.defaultVolume,
    vibrate: settings.defaultVibrate,
    snoozeEnabled: true,
    snoozeMinutes: settings.defaultSnoozeMinutes,
    puzzleType: "random",
    puzzleDifficulty: "sedang",
    createdAt: new Date().toISOString(),
  };
}

interface AlarmContextValue {
  alarms: Alarm[];
  settings: AppSettings;
  ready: boolean;
  ringingAlarm: Alarm | null;
  addAlarm: (a: Alarm) => Promise<void>;
  updateAlarm: (a: Alarm) => Promise<void>;
  deleteAlarm: (id: string) => Promise<void>;
  toggleAlarm: (id: string) => Promise<void>;
  updateSettings: (patch: Partial<AppSettings>) => Promise<void>;
  triggerNow: (id: string) => void;
  dismissRinging: () => void;
  snoozeRinging: () => void;
}

const AlarmContext = createContext<AlarmContextValue | undefined>(undefined);

export function AlarmProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [alarms, setAlarms] = useState<Alarm[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [ready, setReady] = useState(false);
  const [ringingId, setRingingId] = useState<string | null>(null);

  const alarmsRef = useRef<Alarm[]>([]);
  const ringingRef = useRef<string | null>(null);
  const firedKeys = useRef<Set<string>>(new Set());
  const snoozeTargets = useRef<Record<string, number>>({});

  alarmsRef.current = alarms;
  ringingRef.current = ringingId;

  // ---- persistence helpers ----
  const persistAlarms = useCallback(async (next: Alarm[]) => {
    setAlarms(next);
    alarmsRef.current = next;
    await storage.setItem(ALARMS_KEY, JSON.stringify(next));
    syncScheduledNotifications(next);
  }, []);

  // ---- load ----
  useEffect(() => {
    (async () => {
      await configureNotifications();
      const rawAlarms = await storage.getItem<string>(ALARMS_KEY, "[]");
      const rawSettings = await storage.getItem<string>(SETTINGS_KEY, "");
      try {
        if (rawAlarms) setAlarms(JSON.parse(rawAlarms));
      } catch {}
      try {
        if (rawSettings)
          setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(rawSettings) });
      } catch {}
      setReady(true);
    })();
  }, []);

  // ---- foreground scheduler tick ----
  const fireAlarm = useCallback((id: string) => {
    if (ringingRef.current) return; // already ringing
    setRingingId(id);
    ringingRef.current = id;
    router.push("/ring");
  }, [router]);

  useEffect(() => {
    const tick = () => {
      if (ringingRef.current) return;
      const now = new Date();
      const day = now.getDay();
      const hh = now.getHours();
      const mm = now.getMinutes();
      const minuteKey = `${now.getFullYear()}${now.getMonth()}${now.getDate()}${hh}${mm}`;

      // snooze re-rings
      const nowMs = now.getTime();
      for (const [id, target] of Object.entries(snoozeTargets.current)) {
        if (nowMs >= target) {
          delete snoozeTargets.current[id];
          if (alarmsRef.current.some((a) => a.id === id)) {
            fireAlarm(id);
            return;
          }
        }
      }

      for (const a of alarmsRef.current) {
        if (!a.enabled) continue;
        if (a.hour !== hh || a.minute !== mm) continue;
        const dayMatches =
          a.repeatDays.length === 0 || a.repeatDays.includes(day);
        if (!dayMatches) continue;
        const key = `${a.id}-${minuteKey}`;
        if (firedKeys.current.has(key)) continue;
        firedKeys.current.add(key);
        fireAlarm(a.id);
        return;
      }
    };
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [fireAlarm]);

  // ---- notification tap -> open ring ----
  useEffect(() => {
    const sub = Notifications.addNotificationResponseReceivedListener((resp) => {
      const id = resp.notification.request.content.data?.alarmId as
        | string
        | undefined;
      if (id && alarmsRef.current.some((a) => a.id === id)) {
        if (!ringingRef.current) {
          setRingingId(id);
          ringingRef.current = id;
          router.push("/ring");
        }
      }
    });
    return () => sub.remove();
  }, [router]);

  // ---- CRUD ----
  const addAlarm = useCallback(
    async (a: Alarm) => {
      await persistAlarms([...alarmsRef.current, a]);
      if (a.enabled) requestNotificationPermission();
    },
    [persistAlarms],
  );

  const updateAlarm = useCallback(
    async (a: Alarm) => {
      await persistAlarms(
        alarmsRef.current.map((x) => (x.id === a.id ? a : x)),
      );
    },
    [persistAlarms],
  );

  const deleteAlarm = useCallback(
    async (id: string) => {
      await persistAlarms(alarmsRef.current.filter((x) => x.id !== id));
    },
    [persistAlarms],
  );

  const toggleAlarm = useCallback(
    async (id: string) => {
      const next = alarmsRef.current.map((x) =>
        x.id === id ? { ...x, enabled: !x.enabled } : x,
      );
      await persistAlarms(next);
      if (next.find((x) => x.id === id)?.enabled) {
        requestNotificationPermission();
      }
    },
    [persistAlarms],
  );

  const updateSettings = useCallback(async (patch: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      storage.setItem(SETTINGS_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const triggerNow = useCallback(
    (id: string) => {
      if (!ringingRef.current) {
        // Guard the current minute so the foreground scheduler does not
        // immediately re-fire this alarm after it is dismissed/snoozed
        // (relevant when an alarm's time equals the current minute).
        const now = new Date();
        const minuteKey = `${now.getFullYear()}${now.getMonth()}${now.getDate()}${now.getHours()}${now.getMinutes()}`;
        firedKeys.current.add(`${id}-${minuteKey}`);
        setRingingId(id);
        ringingRef.current = id;
        router.push("/ring");
      }
    },
    [router],
  );

  const finishRinging = useCallback(() => {
    setRingingId(null);
    ringingRef.current = null;
  }, []);

  const dismissRinging = useCallback(() => {
    const id = ringingRef.current;
    if (id) {
      delete snoozeTargets.current[id];
      const alarm = alarmsRef.current.find((a) => a.id === id);
      // one-time alarm: disable after dismiss
      if (alarm && alarm.repeatDays.length === 0) {
        persistAlarms(
          alarmsRef.current.map((x) =>
            x.id === id ? { ...x, enabled: false } : x,
          ),
        );
      }
    }
    finishRinging();
  }, [finishRinging, persistAlarms]);

  const snoozeRinging = useCallback(() => {
    const id = ringingRef.current;
    if (id) {
      const alarm = alarmsRef.current.find((a) => a.id === id);
      const mins = alarm?.snoozeMinutes ?? settings.defaultSnoozeMinutes;
      snoozeTargets.current[id] = Date.now() + mins * 60 * 1000;
    }
    finishRinging();
  }, [finishRinging, settings.defaultSnoozeMinutes]);

  const ringingAlarm = useMemo(
    () => alarms.find((a) => a.id === ringingId) ?? null,
    [alarms, ringingId],
  );

  const value = useMemo<AlarmContextValue>(
    () => ({
      alarms,
      settings,
      ready,
      ringingAlarm,
      addAlarm,
      updateAlarm,
      deleteAlarm,
      toggleAlarm,
      updateSettings,
      triggerNow,
      dismissRinging,
      snoozeRinging,
    }),
    [
      alarms,
      settings,
      ready,
      ringingAlarm,
      addAlarm,
      updateAlarm,
      deleteAlarm,
      toggleAlarm,
      updateSettings,
      triggerNow,
      dismissRinging,
      snoozeRinging,
    ],
  );

  return (
    <AlarmContext.Provider value={value}>{children}</AlarmContext.Provider>
  );
}

export function useAlarms(): AlarmContextValue {
  const ctx = useContext(AlarmContext);
  if (!ctx) throw new Error("useAlarms must be used within AlarmProvider");
  return ctx;
}
