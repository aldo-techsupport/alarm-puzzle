import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import React, { useMemo, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  makeDefaultAlarm,
  useAlarms,
} from "@/src/alarm/AlarmContext";
import {
  Alarm,
  AlarmSound,
  DIFFICULTY_LABELS,
  PuzzleDifficulty,
  PuzzleType,
} from "@/src/alarm/types";
import { AppText } from "@/src/components/AppText";
import { DaySelector } from "@/src/components/DaySelector";
import { Slider } from "@/src/components/Slider";
import { SoundPicker } from "@/src/components/SoundPicker";
import { Section, Segmented, Stepper } from "@/src/components/ui";
import { WheelTimePicker } from "@/src/components/WheelTimePicker";
import { useTheme } from "@/src/theme/ThemeContext";
import { RADIUS, SPACING } from "@/src/theme/tokens";

const PUZZLE_TYPES: { value: PuzzleType; label: string; icon: string }[] = [
  { value: "math", label: "Matematika", icon: "calculator" },
  { value: "logic", label: "Logika", icon: "bulb" },
  { value: "word", label: "Kata", icon: "text" },
  { value: "random", label: "Acak (Semua)", icon: "shuffle" },
];

export default function EditAlarmScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { alarms, settings, addAlarm, updateAlarm, deleteAlarm, triggerNow } =
    useAlarms();

  const existing = useMemo(
    () => (id ? alarms.find((a) => a.id === id) : undefined),
    [id, alarms],
  );
  const isEditing = !!existing;

  const [alarm, setAlarm] = useState<Alarm>(
    existing ?? makeDefaultAlarm(settings),
  );

  const patch = (p: Partial<Alarm>) => setAlarm((prev) => ({ ...prev, ...p }));

  const save = async () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    if (isEditing) {
      await updateAlarm(alarm);
    } else {
      await addAlarm(alarm);
    }
    router.back();
  };

  const handleDelete = async () => {
    if (existing) {
      await deleteAlarm(existing.id);
    }
    router.back();
  };

  const handleTest = async () => {
    if (isEditing) {
      await updateAlarm(alarm);
    } else {
      await addAlarm(alarm);
    }
    router.back();
    setTimeout(() => triggerNow(alarm.id), 350);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.surface }]}>
      <View style={[styles.header, { paddingTop: insets.top + SPACING.sm }]}>
        <Pressable
          testID="edit-close-button"
          onPress={() => router.back()}
          style={styles.headerBtn}
        >
          <Ionicons name="close" size={26} color={colors.onSurface} />
        </Pressable>
        <AppText variant="bold" style={styles.headerTitle} color={colors.onSurface}>
          {isEditing ? "Edit Alarm" : "Alarm Baru"}
        </AppText>
        <View style={styles.headerBtn} />
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={{
            padding: SPACING.lg,
            paddingBottom: 140,
          }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={[styles.timeCard, { backgroundColor: colors.surfaceSecondary }]}>
            <WheelTimePicker
              hour={alarm.hour}
              minute={alarm.minute}
              onChange={(h, m) => patch({ hour: h, minute: m })}
            />
          </View>

          <Section title="Nama Alarm">
            <TextInput
              testID="alarm-label-input"
              value={alarm.label}
              onChangeText={(t) => patch({ label: t })}
              placeholder="cth. Bangun pagi, Olahraga…"
              placeholderTextColor={colors.borderStrong}
              style={[
                styles.input,
                { color: colors.onSurface, backgroundColor: colors.surfaceTertiary },
              ]}
              maxLength={40}
            />
          </Section>

          <Section title="Ulangi" subtitle="Kosongkan untuk alarm sekali jalan.">
            <DaySelector
              value={alarm.repeatDays}
              onChange={(d) => patch({ repeatDays: d })}
            />
          </Section>

          <Section
            title="Jenis Teka-teki"
            subtitle="Pilih tantangan yang harus diselesaikan untuk mematikan alarm."
          >
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipRow}
            >
              {PUZZLE_TYPES.map((pt) => {
                const active = alarm.puzzleType === pt.value;
                return (
                  <Pressable
                    key={pt.value}
                    testID={`puzzle-type-${pt.value}`}
                    onPress={() => {
                      Haptics.selectionAsync();
                      patch({ puzzleType: pt.value });
                    }}
                    style={[
                      styles.typeChip,
                      {
                        backgroundColor: active
                          ? colors.brandPrimary
                          : colors.surfaceTertiary,
                      },
                    ]}
                  >
                    <Ionicons
                      name={pt.icon as any}
                      size={16}
                      color={active ? colors.onBrandPrimary : colors.onSurfaceTertiary}
                    />
                    <AppText
                      variant={active ? "bold" : "medium"}
                      style={styles.typeChipText}
                      color={active ? colors.onBrandPrimary : colors.onSurfaceTertiary}
                    >
                      {pt.label}
                    </AppText>
                  </Pressable>
                );
              })}
            </ScrollView>

            <View style={{ marginTop: SPACING.lg }}>
              <AppText variant="medium" style={styles.miniLabel} color={colors.onSurfaceSecondary}>
                Tingkat Kesulitan
              </AppText>
              <Segmented<PuzzleDifficulty>
                testIDPrefix="difficulty"
                value={alarm.puzzleDifficulty}
                onChange={(v) => patch({ puzzleDifficulty: v })}
                options={[
                  { label: DIFFICULTY_LABELS.mudah, value: "mudah" },
                  { label: DIFFICULTY_LABELS.sedang, value: "sedang" },
                  { label: DIFFICULTY_LABELS.sulit, value: "sulit" },
                ]}
              />
              <AppText variant="regular" style={styles.hintText} color={colors.borderStrong}>
                Mudah = 1 soal · Sedang = 2 soal · Sulit = 3 soal
              </AppText>
            </View>
          </Section>

          <Section title="Suara Alarm">
            <SoundPicker
              selected={alarm.sound}
              previewVolume={alarm.volume}
              onSelect={(s: AlarmSound) => patch({ sound: s })}
            />
          </Section>

          <Section
            title="Volume Alarm"
            subtitle="Terpisah dari volume media HP."
          >
            <View style={styles.volRow}>
              <Ionicons name="volume-low" size={20} color={colors.onSurfaceSecondary} />
              <View style={{ flex: 1, marginHorizontal: SPACING.md }}>
                <Slider
                  testID="alarm-volume-slider"
                  value={alarm.volume}
                  onChange={(v) => patch({ volume: v })}
                />
              </View>
              <AppText variant="bold" style={styles.volPct} color={colors.brandPrimary}>
                {Math.round(alarm.volume * 100)}%
              </AppText>
            </View>
          </Section>

          <Section title="Lainnya">
            <View style={styles.switchRow}>
              <View style={styles.switchTextWrap}>
                <Ionicons name="phone-portrait" size={20} color={colors.onSurfaceSecondary} />
                <AppText variant="medium" style={styles.switchLabel} color={colors.onSurface}>
                  Getar
                </AppText>
              </View>
              <Switch
                testID="alarm-vibrate-switch"
                value={alarm.vibrate}
                onValueChange={(v) => patch({ vibrate: v })}
                trackColor={{ false: colors.surfaceTertiary, true: colors.brandPrimary }}
                thumbColor={colors.surface}
              />
            </View>

            <View style={[styles.divider, { backgroundColor: colors.divider }]} />

            <View style={styles.switchRow}>
              <View style={styles.switchTextWrap}>
                <Ionicons name="time" size={20} color={colors.onSurfaceSecondary} />
                <AppText variant="medium" style={styles.switchLabel} color={colors.onSurface}>
                  Izinkan Tunda (Snooze)
                </AppText>
              </View>
              <Switch
                testID="alarm-snooze-switch"
                value={alarm.snoozeEnabled}
                onValueChange={(v) => patch({ snoozeEnabled: v })}
                trackColor={{ false: colors.surfaceTertiary, true: colors.brandPrimary }}
                thumbColor={colors.surface}
              />
            </View>

            {alarm.snoozeEnabled && (
              <View style={{ marginTop: SPACING.md }}>
                <AppText variant="medium" style={styles.miniLabel} color={colors.onSurfaceSecondary}>
                  Durasi Tunda
                </AppText>
                <Stepper
                  testID="alarm-snooze-stepper"
                  value={alarm.snoozeMinutes}
                  onChange={(v) => patch({ snoozeMinutes: v })}
                  min={1}
                  max={30}
                  suffix=" mnt"
                />
              </View>
            )}
          </Section>

          <Pressable
            testID="test-alarm-button"
            onPress={handleTest}
            style={[styles.testBtn, { borderColor: colors.brandPrimary }]}
          >
            <Ionicons name="play" size={18} color={colors.brandPrimary} />
            <AppText variant="bold" style={styles.testBtnText} color={colors.brandPrimary}>
              Tes Alarm Ini Sekarang
            </AppText>
          </Pressable>

          {isEditing && (
            <Pressable
              testID="delete-alarm-button"
              onPress={handleDelete}
              style={styles.deleteBtn}
            >
              <Ionicons name="trash" size={18} color={colors.error} />
              <AppText variant="bold" style={styles.testBtnText} color={colors.error}>
                Hapus Alarm
              </AppText>
            </Pressable>
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      <View
        style={[
          styles.footer,
          {
            paddingBottom: insets.bottom + SPACING.md,
            backgroundColor: colors.surface,
            borderTopColor: colors.divider,
          },
        ]}
      >
        <Pressable
          testID="save-alarm-button"
          onPress={save}
          style={[styles.saveBtn, { backgroundColor: colors.brandPrimary }]}
        >
          <AppText variant="bold" style={styles.saveText} color={colors.onBrandPrimary}>
            Simpan Alarm
          </AppText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.sm,
  },
  headerBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  headerTitle: { fontSize: 18 },
  timeCard: {
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.lg,
    marginBottom: SPACING.xl,
  },
  input: {
    height: 52,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.lg,
    fontSize: 16,
    fontFamily: "PlusJakartaSans-Medium",
  },
  chipRow: {
    gap: SPACING.sm,
    paddingRight: SPACING.sm,
  },
  typeChip: {
    flexShrink: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    height: 44,
    paddingHorizontal: SPACING.lg,
    borderRadius: RADIUS.pill,
  },
  typeChipText: { fontSize: 14 },
  miniLabel: { fontSize: 13, marginBottom: SPACING.sm },
  hintText: { fontSize: 12, marginTop: SPACING.sm },
  volRow: { flexDirection: "row", alignItems: "center" },
  volPct: { fontSize: 14, width: 44, textAlign: "right" },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  switchTextWrap: { flexDirection: "row", alignItems: "center", gap: SPACING.md },
  switchLabel: { fontSize: 15 },
  divider: { height: 1, marginVertical: SPACING.md },
  testBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: SPACING.sm,
    height: 52,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
  },
  deleteBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: SPACING.sm,
    height: 52,
    marginTop: SPACING.md,
  },
  testBtnText: { fontSize: 15 },
  footer: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
  },
  saveBtn: {
    height: 56,
    borderRadius: RADIUS.md,
    alignItems: "center",
    justifyContent: "center",
  },
  saveText: { fontSize: 16 },
});
