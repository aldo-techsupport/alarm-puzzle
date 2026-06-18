// Notification scheduling for background / lock-screen alarms.
// NOTE: Full lock-screen ringing + custom channel sound only works in a
// native build (APK), not in Expo Go. All calls are guarded so Expo Go and
// web never crash.
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

import { Alarm } from "./types";
import { BUILTIN_SOUNDS, getBuiltinSound } from "./sounds";

let configured = false;

export async function configureNotifications(): Promise<void> {
  if (configured) return;
  configured = true;
  try {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
      }),
    });

    if (Platform.OS === "android") {
      // One high-importance channel per built-in sound so the lock-screen
      // notification plays the correct tone.
      for (const s of BUILTIN_SOUNDS) {
        await Notifications.setNotificationChannelAsync(`alarm-${s.id}`, {
          name: `Alarm — ${s.name}`,
          importance: Notifications.AndroidImportance.MAX,
          sound: s.notificationFile,
          vibrationPattern: [0, 400, 250, 400],
          bypassDnd: true,
          lockscreenVisibility:
            Notifications.AndroidNotificationVisibility.PUBLIC,
          enableVibrate: true,
          audioAttributes: {
            usage: Notifications.AndroidAudioUsage.ALARM,
            contentType: Notifications.AndroidAudioContentType.SONIFICATION,
          },
        });
      }
    }
  } catch (e) {
    console.log("[scheduler] configure failed (expected in Expo Go):", e);
  }
}

export async function requestNotificationPermission(): Promise<boolean> {
  try {
    const { status } = await Notifications.getPermissionsAsync();
    if (status === "granted") return true;
    const req = await Notifications.requestPermissionsAsync();
    return req.status === "granted";
  } catch {
    return false;
  }
}

function nextOneTimeDate(hour: number, minute: number): Date {
  const now = new Date();
  const d = new Date();
  d.setHours(hour, minute, 0, 0);
  if (d.getTime() <= now.getTime()) {
    d.setDate(d.getDate() + 1);
  }
  return d;
}

async function scheduleOne(alarm: Alarm): Promise<void> {
  const channelId =
    alarm.sound.kind === "builtin"
      ? `alarm-${alarm.sound.id}`
      : `alarm-${getBuiltinSound("beep-klasik").id}`;
  const soundFile =
    alarm.sound.kind === "builtin"
      ? getBuiltinSound(alarm.sound.id).notificationFile
      : "beep-klasik.wav";

  const content: Notifications.NotificationContentInput = {
    title: alarm.label || "Alarm Pintar",
    body: `${String(alarm.hour).padStart(2, "0")}:${String(alarm.minute).padStart(2, "0")} — Selesaikan teka-teki untuk mematikan`,
    sound: soundFile,
    data: { alarmId: alarm.id },
    ...(Platform.OS === "android" ? {} : {}),
  };

  if (alarm.repeatDays.length === 0) {
    const date = nextOneTimeDate(alarm.hour, alarm.minute);
    await Notifications.scheduleNotificationAsync({
      identifier: `${alarm.id}`,
      content,
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date,
        channelId,
      },
    });
  } else {
    for (const day of alarm.repeatDays) {
      await Notifications.scheduleNotificationAsync({
        identifier: `${alarm.id}-${day}`,
        content,
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
          weekday: day + 1, // expo: 1=Sunday ... 7=Saturday
          hour: alarm.hour,
          minute: alarm.minute,
          channelId,
        },
      });
    }
  }
}

// Re-sync OS scheduled notifications with the current alarm set.
export async function syncScheduledNotifications(
  alarms: Alarm[],
): Promise<void> {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    for (const a of alarms) {
      if (a.enabled) {
        await scheduleOne(a);
      }
    }
  } catch (e) {
    console.log("[scheduler] sync failed (expected in Expo Go):", e);
  }
}
