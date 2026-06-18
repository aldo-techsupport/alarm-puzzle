import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
import { Pressable, StyleSheet, Switch, View } from "react-native";

import { AppText } from "@/src/components/AppText";
import {
  Alarm,
  DAY_LABELS,
  DAY_LABELS_FULL,
  PUZZLE_LABELS,
} from "@/src/alarm/types";
import { soundDisplayName } from "@/src/alarm/sounds";
import { useTheme } from "@/src/theme/ThemeContext";
import { RADIUS, SPACING } from "@/src/theme/tokens";

interface AlarmCardProps {
  alarm: Alarm;
  onPress: () => void;
  onToggle: () => void;
}

function repeatText(days: number[]): string {
  if (days.length === 0) return "Sekali";
  if (days.length === 7) return "Setiap hari";
  const weekdays = [1, 2, 3, 4, 5];
  if (
    days.length === 5 &&
    weekdays.every((d) => days.includes(d))
  )
    return "Hari kerja";
  if (days.length === 2 && days.includes(0) && days.includes(6))
    return "Akhir pekan";
  return days
    .slice()
    .sort((a, b) => a - b)
    .map((d) => DAY_LABELS[d])
    .join(", ");
}

export function AlarmCard({ alarm, onPress, onToggle }: AlarmCardProps) {
  const { colors } = useTheme();
  const time = `${String(alarm.hour).padStart(2, "0")}:${String(alarm.minute).padStart(2, "0")}`;
  const dim = !alarm.enabled;

  const handleToggle = () => {
    Haptics.selectionAsync();
    onToggle();
  };

  return (
    <Pressable
      testID={`alarm-card-${alarm.id}`}
      onPress={onPress}
      style={[styles.card, { backgroundColor: colors.surfaceSecondary }]}
    >
      <View style={styles.topRow}>
        <View style={{ flex: 1 }}>
          {!!alarm.label && (
            <AppText
              variant="semibold"
              style={styles.label}
              color={dim ? colors.borderStrong : colors.onSurfaceSecondary}
              numberOfLines={1}
            >
              {alarm.label}
            </AppText>
          )}
          <AppText
            variant="display"
            style={styles.time}
            color={dim ? colors.borderStrong : colors.onSurface}
          >
            {time}
          </AppText>
        </View>
        <Switch
          testID={`alarm-toggle-${alarm.id}`}
          value={alarm.enabled}
          onValueChange={handleToggle}
          trackColor={{ false: colors.surfaceTertiary, true: colors.brandPrimary }}
          thumbColor={colors.surface}
        />
      </View>

      <AppText
        variant="medium"
        style={styles.repeat}
        color={dim ? colors.borderStrong : colors.onSurfaceSecondary}
      >
        {repeatText(alarm.repeatDays)}
      </AppText>

      <View style={styles.metaRow}>
        <View style={[styles.chip, { backgroundColor: colors.surfaceTertiary }]}>
          <Ionicons
            name="extension-puzzle"
            size={13}
            color={colors.onSurfaceTertiary}
          />
          <AppText variant="medium" style={styles.chipText} color={colors.onSurfaceTertiary}>
            {PUZZLE_LABELS[alarm.puzzleType]}
          </AppText>
        </View>
        <View style={[styles.chip, { backgroundColor: colors.surfaceTertiary }]}>
          <Ionicons
            name="musical-notes"
            size={13}
            color={colors.onSurfaceTertiary}
          />
          <AppText variant="medium" style={styles.chipText} color={colors.onSurfaceTertiary}>
            {soundDisplayName(alarm.sound)}
          </AppText>
        </View>
        {alarm.vibrate && (
          <View style={[styles.chip, { backgroundColor: colors.surfaceTertiary }]}>
            <Ionicons name="phone-portrait" size={13} color={colors.onSurfaceTertiary} />
          </View>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  label: {
    fontSize: 14,
    marginBottom: 2,
  },
  time: {
    fontSize: 44,
    lineHeight: 50,
  },
  repeat: {
    fontSize: 13,
    marginTop: 2,
  },
  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: SPACING.sm,
    marginTop: SPACING.md,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
  },
  chipText: {
    fontSize: 12,
  },
});

export { repeatText, DAY_LABELS_FULL };
