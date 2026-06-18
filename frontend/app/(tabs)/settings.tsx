import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { ScrollView, StyleSheet, Switch, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAlarms } from "@/src/alarm/AlarmContext";
import { AlarmSound } from "@/src/alarm/types";
import { AppText } from "@/src/components/AppText";
import { Slider } from "@/src/components/Slider";
import { SoundPicker } from "@/src/components/SoundPicker";
import { Section, Segmented, Stepper } from "@/src/components/ui";
import { useTheme, ThemeMode } from "@/src/theme/ThemeContext";
import { SPACING } from "@/src/theme/tokens";

export default function SettingsScreen() {
  const { colors } = useTheme();
  const { mode, setMode } = useTheme();
  const insets = useSafeAreaInsets();
  const { settings, updateSettings } = useAlarms();

  const selectedSound: AlarmSound = {
    kind: "builtin",
    id: settings.defaultSoundId,
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.surface }]}>
      <View style={[styles.header, { paddingTop: insets.top + SPACING.md }]}>
        <AppText variant="bold" style={styles.title} color={colors.onSurface}>
          Pengaturan
        </AppText>
      </View>

      <ScrollView
        contentContainerStyle={{
          padding: SPACING.lg,
          paddingBottom: insets.bottom + 100,
        }}
        showsVerticalScrollIndicator={false}
      >
        <Section
          title="Volume Alarm"
          subtitle="Volume khusus alarm — terpisah dari volume media HP."
        >
          <View style={styles.volRow}>
            <Ionicons name="volume-low" size={22} color={colors.onSurfaceSecondary} />
            <View style={{ flex: 1, marginHorizontal: SPACING.md }}>
              <Slider
                testID="settings-volume-slider"
                value={settings.defaultVolume}
                onChange={(v) => updateSettings({ defaultVolume: v })}
              />
            </View>
            <Ionicons name="volume-high" size={22} color={colors.onSurfaceSecondary} />
          </View>
          <AppText
            variant="bold"
            style={styles.volPct}
            color={colors.brandPrimary}
          >
            {Math.round(settings.defaultVolume * 100)}%
          </AppText>
        </Section>

        <Section title="Suara Alarm Default">
          <SoundPicker
            selected={selectedSound}
            allowDevice={false}
            previewVolume={settings.defaultVolume}
            onSelect={(s) => {
              if (s.kind === "builtin")
                updateSettings({ defaultSoundId: s.id });
            }}
          />
        </Section>

        <Section title="Tunda (Snooze) Default">
          <Stepper
            testID="settings-snooze-stepper"
            value={settings.defaultSnoozeMinutes}
            onChange={(v) => updateSettings({ defaultSnoozeMinutes: v })}
            min={1}
            max={30}
            suffix=" mnt"
          />
        </Section>

        <Section title="Getar Default">
          <View style={styles.switchRow}>
            <AppText variant="medium" style={styles.switchLabel} color={colors.onSurface}>
              Getarkan saat alarm berbunyi
            </AppText>
            <Switch
              testID="settings-vibrate-switch"
              value={settings.defaultVibrate}
              onValueChange={(v) => updateSettings({ defaultVibrate: v })}
              trackColor={{ false: colors.surfaceTertiary, true: colors.brandPrimary }}
              thumbColor={colors.surface}
            />
          </View>
        </Section>

        <Section title="Tema Tampilan">
          <Segmented<ThemeMode>
            testIDPrefix="theme-mode"
            value={mode}
            onChange={setMode}
            options={[
              { label: "Sistem", value: "system" },
              { label: "Terang", value: "light" },
              { label: "Gelap", value: "dark" },
            ]}
          />
        </Section>

        <View style={[styles.note, { backgroundColor: colors.surfaceSecondary }]}>
          <Ionicons name="information-circle" size={20} color={colors.info} />
          <AppText variant="regular" style={styles.noteText} color={colors.onSurfaceSecondary}>
            Agar alarm tetap berbunyi saat layar terkunci / aplikasi tertutup,
            aplikasi perlu di-build menjadi APK (fitur ini tidak aktif di Expo Go).
          </AppText>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.sm,
  },
  title: { fontSize: 28 },
  volRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  volPct: {
    fontSize: 16,
    textAlign: "center",
    marginTop: SPACING.xs,
  },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  switchLabel: {
    fontSize: 15,
    flex: 1,
    marginRight: SPACING.md,
  },
  note: {
    flexDirection: "row",
    gap: SPACING.sm,
    padding: SPACING.lg,
    borderRadius: 16,
  },
  noteText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
  },
});
