import React from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { AppText } from "@/src/components/AppText";
import { DAY_LABELS } from "@/src/alarm/types";
import { useTheme } from "@/src/theme/ThemeContext";
import { RADIUS, SPACING } from "@/src/theme/tokens";

interface DaySelectorProps {
  value: number[]; // 0=Sun..6=Sat
  onChange: (days: number[]) => void;
}

// Display order Mon..Sun feels natural for Indonesia; map to 0=Sun index.
const ORDER = [1, 2, 3, 4, 5, 6, 0];

export function DaySelector({ value, onChange }: DaySelectorProps) {
  const { colors } = useTheme();

  const toggle = (day: number) => {
    if (value.includes(day)) {
      onChange(value.filter((d) => d !== day));
    } else {
      onChange([...value, day].sort((a, b) => a - b));
    }
  };

  return (
    <View style={styles.row}>
      {ORDER.map((day) => {
        const active = value.includes(day);
        return (
          <Pressable
            key={day}
            testID={`day-pill-${day}`}
            onPress={() => toggle(day)}
            style={[
              styles.pill,
              {
                backgroundColor: active
                  ? colors.brandPrimary
                  : colors.surfaceTertiary,
              },
            ]}
          >
            <AppText
              variant={active ? "bold" : "medium"}
              style={styles.pillText}
              color={active ? colors.onBrandPrimary : colors.onSurfaceTertiary}
            >
              {DAY_LABELS[day]}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: SPACING.xs,
  },
  pill: {
    flex: 1,
    height: 44,
    borderRadius: RADIUS.md,
    alignItems: "center",
    justifyContent: "center",
  },
  pillText: {
    fontSize: 12,
  },
});
