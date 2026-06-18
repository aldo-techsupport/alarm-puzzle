import { Ionicons } from "@expo/vector-icons";
import { setAudioModeAsync, useAudioPlayer } from "expo-audio";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  Vibration,
  View,
} from "react-native";

import { useAlarms } from "@/src/alarm/AlarmContext";
import { Alarm } from "@/src/alarm/types";
import { resolveSoundSource } from "@/src/alarm/sounds";
import {
  Puzzle,
  generatePuzzle,
  normalizeAnswer,
  puzzleCountFor,
} from "@/src/puzzle/generator";
import { AppText } from "@/src/components/AppText";
import { SlideToConfirm } from "@/src/components/SlideToConfirm";
import { RADIUS, RING_COLORS, SPACING } from "@/src/theme/tokens";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";

const VIBRATION_PATTERN = [0, 700, 500, 700, 500];

function useClock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return now;
}

export default function RingRoute() {
  const { ringingAlarm } = useAlarms();
  const router = useRouter();

  useEffect(() => {
    if (!ringingAlarm) {
      if (router.canGoBack()) router.back();
      else router.replace("/alarms");
    }
  }, [ringingAlarm, router]);

  if (!ringingAlarm) return <View style={{ flex: 1, backgroundColor: RING_COLORS.bgTop }} />;
  return <RingScreen alarm={ringingAlarm} />;
}

function RingScreen({ alarm }: { alarm: Alarm }) {
  const router = useRouter();
  const { dismissRinging, snoozeRinging } = useAlarms();
  const now = useClock();
  const player = useAudioPlayer(resolveSoundSource(alarm.sound));

  const [phase, setPhase] = useState<"alarm" | "puzzle">("alarm");
  const intent = useRef<"dismiss" | "snooze">("dismiss");
  const [trackWidth, setTrackWidth] = useState(0);

  const count = puzzleCountFor(alarm.puzzleDifficulty);
  const puzzles = useMemo<Puzzle[]>(
    () =>
      Array.from({ length: count }, () =>
        generatePuzzle(alarm.puzzleType, alarm.puzzleDifficulty),
      ),
    [count, alarm.puzzleType, alarm.puzzleDifficulty],
  );
  const [index, setIndex] = useState(0);
  const [entry, setEntry] = useState("");
  const [textAnswer, setTextAnswer] = useState("");

  const shake = useSharedValue(0);
  const clockShake = useSharedValue(0);

  // ---- audio + vibration ----
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        await setAudioModeAsync({
          playsInSilentMode: true,
          shouldPlayInBackground: true,
          interruptionMode: "doNotMix",
        });
      } catch {}
      if (!mounted) return;
      try {
        player.loop = true;
        player.volume = alarm.volume;
        player.play();
      } catch {}
    })();

    if (alarm.vibrate) {
      try {
        Vibration.vibrate(VIBRATION_PATTERN, true);
      } catch {}
    }

    clockShake.value = withRepeat(
      withSequence(
        withTiming(-1, { duration: 90 }),
        withTiming(1, { duration: 90 }),
      ),
      -1,
      true,
    );

    return () => {
      mounted = false;
      try {
        player.pause();
      } catch {}
      Vibration.cancel();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const stopAll = () => {
    try {
      player.pause();
    } catch {}
    Vibration.cancel();
  };

  const finish = (action: "dismiss" | "snooze") => {
    stopAll();
    if (action === "snooze") snoozeRinging();
    else dismissRinging();
    // Navigation is handled by RingRoute when ringingAlarm becomes null,
    // avoiding a double GO_BACK.
  };

  const startPuzzle = (which: "dismiss" | "snooze") => {
    intent.current = which;
    setIndex(0);
    setEntry("");
    setTextAnswer("");
    setPhase("puzzle");
  };

  const wrong = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    shake.value = withSequence(
      withTiming(-12, { duration: 50 }),
      withTiming(12, { duration: 50 }),
      withTiming(-8, { duration: 50 }),
      withTiming(8, { duration: 50 }),
      withTiming(0, { duration: 50 }),
    );
    setEntry("");
    setTextAnswer("");
  };

  const correct = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    if (index + 1 >= puzzles.length) {
      finish(intent.current);
    } else {
      setIndex((i) => i + 1);
      setEntry("");
      setTextAnswer("");
    }
  };

  const submit = (value: string) => {
    const current = puzzles[index];
    if (normalizeAnswer(value) === normalizeAnswer(current.answer)) correct();
    else wrong();
  };

  const clockStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: clockShake.value * (phase === "alarm" ? 4 : 0) },
      { rotate: `${clockShake.value * (phase === "alarm" ? 0.6 : 0)}deg` },
    ],
  }));
  const shakeStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shake.value }],
  }));

  const timeStr = `${String(alarm.hour).padStart(2, "0")}:${String(alarm.minute).padStart(2, "0")}`;
  const liveStr = now.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  return (
    <LinearGradient
      colors={[RING_COLORS.bgTop, RING_COLORS.bgBottom]}
      style={styles.container}
    >
      {phase === "alarm" ? (
        <View style={styles.alarmPhase}>
          <View style={styles.alarmTop}>
            <View style={styles.bellWrap}>
              <Ionicons name="alarm" size={40} color={RING_COLORS.accent} />
            </View>
            {!!alarm.label && (
              <AppText variant="bold" style={styles.label} color={RING_COLORS.onDark}>
                {alarm.label}
              </AppText>
            )}
            <Animated.View style={clockStyle}>
              <AppText variant="display" style={styles.bigTime} color={RING_COLORS.onDark}>
                {timeStr}
              </AppText>
            </Animated.View>
            <AppText variant="medium" style={styles.liveTime} color={RING_COLORS.accent}>
              {liveStr}
            </AppText>
            <AppText variant="medium" style={styles.hint} color={RING_COLORS.onDark}>
              Selesaikan teka-teki untuk mematikan alarm
            </AppText>
          </View>

          <View
            style={styles.alarmBottom}
            onLayout={(e) => setTrackWidth(e.nativeEvent.layout.width)}
          >
            {alarm.snoozeEnabled && (
              <Pressable
                testID="ring-snooze-button"
                onPress={() => startPuzzle("snooze")}
                style={styles.snoozeBtn}
              >
                <Ionicons name="time-outline" size={20} color={RING_COLORS.onDark} />
                <AppText variant="bold" style={styles.snoozeText} color={RING_COLORS.onDark}>
                  Tunda {alarm.snoozeMinutes} menit
                </AppText>
              </Pressable>
            )}
            {trackWidth > 0 && (
              <SlideToConfirm
                testID="ring-slide-dismiss"
                label="Geser untuk matikan"
                trackWidth={trackWidth}
                onConfirm={() => startPuzzle("dismiss")}
              />
            )}
          </View>
        </View>
      ) : (
        <KeyboardAvoidingView
          style={styles.puzzlePhase}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <PuzzleView
            puzzle={puzzles[index]}
            index={index}
            total={puzzles.length}
            intent={intent.current}
            entry={entry}
            setEntry={setEntry}
            textAnswer={textAnswer}
            setTextAnswer={setTextAnswer}
            onSubmit={submit}
            shakeStyle={shakeStyle}
          />
        </KeyboardAvoidingView>
      )}
    </LinearGradient>
  );
}

function ProgressDots({ total, index }: { total: number; index: number }) {
  return (
    <View style={styles.dots}>
      {Array.from({ length: total }).map((_, i) => (
        <View
          key={i}
          style={[
            styles.dot,
            {
              backgroundColor:
                i < index
                  ? RING_COLORS.accent
                  : i === index
                    ? RING_COLORS.onDark
                    : "rgba(255,255,255,0.25)",
              width: i === index ? 24 : 10,
            },
          ]}
        />
      ))}
    </View>
  );
}

interface PuzzleViewProps {
  puzzle: Puzzle;
  index: number;
  total: number;
  intent: "dismiss" | "snooze";
  entry: string;
  setEntry: (s: string) => void;
  textAnswer: string;
  setTextAnswer: (s: string) => void;
  onSubmit: (value: string) => void;
  shakeStyle: any;
}

const NUM_KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "back", "0", "ok"];

function PuzzleView({
  puzzle,
  index,
  total,
  intent,
  entry,
  setEntry,
  textAnswer,
  setTextAnswer,
  onSubmit,
  shakeStyle,
}: PuzzleViewProps) {
  const press = (key: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (key === "back") setEntry(entry.slice(0, -1));
    else if (key === "ok") {
      if (entry.length > 0) onSubmit(entry);
    } else setEntry(entry + key);
  };

  return (
    <View style={styles.puzzleInner}>
      <View style={styles.puzzleHeader}>
        <AppText variant="bold" style={styles.intentText} color={RING_COLORS.accent}>
          {intent === "snooze" ? "TUNDA ALARM" : "MATIKAN ALARM"}
        </AppText>
        <ProgressDots total={total} index={index} />
        <AppText variant="medium" style={styles.prompt} color={RING_COLORS.onDark}>
          {puzzle.prompt}
        </AppText>
      </View>

      <Animated.View style={[styles.questionWrap, shakeStyle]}>
        <AppText
          testID="puzzle-question"
          variant={puzzle.type === "math" ? "display" : "bold"}
          style={[
            styles.question,
            puzzle.type === "math" ? styles.questionMath : styles.questionText,
          ]}
          color={RING_COLORS.onDark}
        >
          {puzzle.question}
        </AppText>
        {!!puzzle.hint && (
          <AppText variant="medium" style={styles.qhint} color={RING_COLORS.accent}>
            {puzzle.hint}
          </AppText>
        )}
        {puzzle.input === "numpad" && (
          <View style={[styles.entryBox, { borderColor: RING_COLORS.accent }]}>
            <AppText variant="display" style={styles.entryText} color={RING_COLORS.onDark}>
              {entry || "—"}
            </AppText>
          </View>
        )}
      </Animated.View>

      {puzzle.input === "numpad" && (
        <View style={styles.numpad}>
          {NUM_KEYS.map((k) => (
            <Pressable
              key={k}
              testID={`numpad-key-${k}`}
              onPress={() => press(k)}
              style={[
                styles.key,
                k === "ok" && { backgroundColor: RING_COLORS.accent },
                k === "back" && { backgroundColor: "rgba(0,0,0,0.25)" },
              ]}
            >
              {k === "back" ? (
                <Ionicons name="backspace" size={28} color={RING_COLORS.onDark} />
              ) : k === "ok" ? (
                <Ionicons name="checkmark" size={32} color={RING_COLORS.bgTop} />
              ) : (
                <AppText variant="display" style={styles.keyText} color={RING_COLORS.onDark}>
                  {k}
                </AppText>
              )}
            </Pressable>
          ))}
        </View>
      )}

      {puzzle.input === "choice" && (
        <View style={styles.choices}>
          {puzzle.choices?.map((c) => (
            <Pressable
              key={c}
              testID={`choice-${c}`}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                onSubmit(c);
              }}
              style={styles.choiceBtn}
            >
              <AppText variant="display" style={styles.choiceText} color={RING_COLORS.onDark}>
                {c}
              </AppText>
            </Pressable>
          ))}
        </View>
      )}

      {puzzle.input === "text" && (
        <View style={styles.textInputWrap}>
          <TextInput
            testID="word-answer-input"
            value={textAnswer}
            onChangeText={setTextAnswer}
            autoCapitalize="none"
            autoCorrect={false}
            placeholder="Ketik jawaban…"
            placeholderTextColor="rgba(255,255,255,0.4)"
            style={styles.textInput}
          />
          <Pressable
            testID="word-submit-button"
            onPress={() => textAnswer.trim().length > 0 && onSubmit(textAnswer)}
            style={[styles.submitBtn, { backgroundColor: RING_COLORS.accent }]}
          >
            <AppText variant="bold" style={styles.submitText} color={RING_COLORS.bgTop}>
              Periksa Jawaban
            </AppText>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  alarmPhase: {
    flex: 1,
    justifyContent: "space-between",
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING["3xl"] + SPACING.xl,
    paddingBottom: SPACING["2xl"],
  },
  alarmTop: { alignItems: "center", flex: 1, justifyContent: "center" },
  bellWrap: { marginBottom: SPACING.lg },
  label: { fontSize: 20, marginBottom: SPACING.sm, textAlign: "center" },
  bigTime: { fontSize: 96, lineHeight: 104 },
  liveTime: { fontSize: 16, marginTop: SPACING.sm },
  hint: {
    fontSize: 15,
    textAlign: "center",
    marginTop: SPACING.xl,
    opacity: 0.9,
    paddingHorizontal: SPACING.lg,
  },
  alarmBottom: { gap: SPACING.lg },
  snoozeBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: SPACING.sm,
    height: 52,
    borderRadius: RADIUS.pill,
    backgroundColor: "rgba(0,0,0,0.2)",
  },
  snoozeText: { fontSize: 15 },

  puzzlePhase: { flex: 1 },
  puzzleInner: {
    flex: 1,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING["3xl"] + SPACING.md,
    paddingBottom: SPACING.xl,
  },
  puzzleHeader: { alignItems: "center" },
  intentText: { fontSize: 13, letterSpacing: 1.5, marginBottom: SPACING.md },
  dots: { flexDirection: "row", gap: 6, marginBottom: SPACING.lg },
  dot: { height: 10, borderRadius: 5 },
  prompt: { fontSize: 16, textAlign: "center" },
  questionWrap: { alignItems: "center", flex: 1, justifyContent: "center" },
  question: { textAlign: "center" },
  questionMath: { fontSize: 56, lineHeight: 64 },
  questionText: { fontSize: 30, lineHeight: 40, paddingHorizontal: SPACING.md },
  qhint: { fontSize: 14, marginTop: SPACING.md },
  entryBox: {
    marginTop: SPACING.xl,
    minWidth: 160,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.md,
    borderWidth: 2,
    alignItems: "center",
  },
  entryText: { fontSize: 40 },
  numpad: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: SPACING.sm,
  },
  key: {
    width: "31%",
    height: 64,
    borderRadius: RADIUS.pill,
    backgroundColor: "rgba(255,255,255,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  keyText: { fontSize: 28 },
  choices: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: SPACING.md,
  },
  choiceBtn: {
    width: "47%",
    height: 80,
    borderRadius: RADIUS.lg,
    backgroundColor: "rgba(255,255,255,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  choiceText: { fontSize: 36 },
  textInputWrap: { gap: SPACING.md },
  textInput: {
    height: 56,
    borderRadius: RADIUS.md,
    backgroundColor: "rgba(255,255,255,0.12)",
    paddingHorizontal: SPACING.lg,
    fontSize: 18,
    fontFamily: "PlusJakartaSans-SemiBold",
    color: "#FFF7ED",
  },
  submitBtn: {
    height: 56,
    borderRadius: RADIUS.md,
    alignItems: "center",
    justifyContent: "center",
  },
  submitText: { fontSize: 16 },
});
