import React from "react";
import { Pressable, StyleSheet, View, ViewStyle } from "react-native";

import { AppText } from "@/src/components/AppText";
import { useTheme } from "@/src/theme/ThemeContext";
import { RADIUS, SPACING } from "@/src/theme/tokens";

export function Section({
  title,
  subtitle,
  children,
  style,
}: {
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  style?: ViewStyle;
}) {
  const { colors } = useTheme();
  return (
    <View style={[styles.section, style]}>
      {!!title && (
        <AppText variant="bold" style={styles.sectionTitle} color={colors.onSurface}>
          {title}
        </AppText>
      )}
      {!!subtitle && (
        <AppText
          variant="regular"
          style={styles.sectionSub}
          color={colors.onSurfaceSecondary}
        >
          {subtitle}
        </AppText>
      )}
      <View
        style={[styles.card, { backgroundColor: colors.surfaceSecondary }]}
      >
        {children}
      </View>
    </View>
  );
}

export interface SegOption<T> {
  label: string;
  value: T;
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  testIDPrefix,
}: {
  options: SegOption<T>[];
  value: T;
  onChange: (v: T) => void;
  testIDPrefix?: string;
}) {
  const { colors } = useTheme();
  return (
    <View style={[styles.seg, { backgroundColor: colors.surfaceTertiary }]}>
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <Pressable
            key={opt.value}
            testID={testIDPrefix ? `${testIDPrefix}-${opt.value}` : undefined}
            onPress={() => onChange(opt.value)}
            style={[
              styles.segItem,
              active && { backgroundColor: colors.brandPrimary },
            ]}
          >
            <AppText
              variant={active ? "bold" : "medium"}
              style={styles.segText}
              color={active ? colors.onBrandPrimary : colors.onSurfaceTertiary}
            >
              {opt.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Stepper({
  value,
  onChange,
  min = 1,
  max = 60,
  step = 1,
  suffix = "",
  testID,
}: {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  step?: number;
  suffix?: string;
  testID?: string;
}) {
  const { colors } = useTheme();
  const dec = () => onChange(Math.max(min, value - step));
  const inc = () => onChange(Math.min(max, value + step));
  return (
    <View style={styles.stepper} testID={testID}>
      <Pressable
        testID={testID ? `${testID}-dec` : undefined}
        onPress={dec}
        style={[styles.stepBtn, { backgroundColor: colors.surfaceTertiary }]}
      >
        <AppText variant="bold" style={styles.stepSign} color={colors.onSurfaceTertiary}>
          −
        </AppText>
      </Pressable>
      <AppText variant="bold" style={styles.stepVal} color={colors.onSurface}>
        {value}
        {suffix}
      </AppText>
      <Pressable
        testID={testID ? `${testID}-inc` : undefined}
        onPress={inc}
        style={[styles.stepBtn, { backgroundColor: colors.surfaceTertiary }]}
      >
        <AppText variant="bold" style={styles.stepSign} color={colors.onSurfaceTertiary}>
          +
        </AppText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: SPACING.xl,
  },
  sectionTitle: {
    fontSize: 16,
    marginBottom: SPACING.xs,
  },
  sectionSub: {
    fontSize: 13,
    marginBottom: SPACING.md,
    lineHeight: 19,
  },
  card: {
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
  },
  seg: {
    flexDirection: "row",
    borderRadius: RADIUS.md,
    padding: 4,
    gap: 4,
  },
  segItem: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: RADIUS.sm + 2,
    alignItems: "center",
  },
  segText: {
    fontSize: 14,
  },
  stepper: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  stepBtn: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.md,
    alignItems: "center",
    justifyContent: "center",
  },
  stepSign: {
    fontSize: 24,
    lineHeight: 28,
  },
  stepVal: {
    fontSize: 20,
  },
});
