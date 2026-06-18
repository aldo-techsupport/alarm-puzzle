import React from "react";
import { Text, TextProps, StyleSheet } from "react-native";

import { useTheme } from "@/src/theme/ThemeContext";
import { FONTS } from "@/src/theme/tokens";

type Variant =
  | "display"
  | "displayMedium"
  | "regular"
  | "medium"
  | "semibold"
  | "bold";

interface AppTextProps extends TextProps {
  variant?: Variant;
  color?: string;
}

const FONT_MAP: Record<Variant, string> = {
  display: FONTS.display,
  displayMedium: FONTS.displayMedium,
  regular: FONTS.regular,
  medium: FONTS.medium,
  semibold: FONTS.semibold,
  bold: FONTS.bold,
};

export function AppText({
  variant = "regular",
  color,
  style,
  ...rest
}: AppTextProps) {
  const { colors } = useTheme();
  return (
    <Text
      {...rest}
      style={[
        styles.base,
        { fontFamily: FONT_MAP[variant], color: color ?? colors.onSurface },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  base: {
    includeFontPadding: false,
  },
});
