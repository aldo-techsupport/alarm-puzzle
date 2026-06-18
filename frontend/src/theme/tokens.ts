// Design tokens for Alarm Pintar — sourced from design_guidelines.json.
// Material You / Expressive: calm tonal mint UI, urgent amber/crimson ringing state.

export type ThemeName = "light" | "dark";

export interface ColorTokens {
  surface: string;
  onSurface: string;
  surfaceSecondary: string;
  onSurfaceSecondary: string;
  surfaceTertiary: string;
  onSurfaceTertiary: string;
  surfaceInverse: string;
  onSurfaceInverse: string;
  brand: string;
  brandPrimary: string;
  onBrandPrimary: string;
  brandSecondary: string;
  onBrandSecondary: string;
  brandTertiary: string;
  onBrandTertiary: string;
  success: string;
  onSuccess: string;
  warning: string;
  onWarning: string;
  error: string;
  onError: string;
  info: string;
  onInfo: string;
  border: string;
  borderStrong: string;
  divider: string;
}

export const COLORS: Record<ThemeName, ColorTokens> = {
  light: {
    surface: "#F8FAF9",
    onSurface: "#111827",
    surfaceSecondary: "#E8F0EB",
    onSurfaceSecondary: "#064E3B",
    surfaceTertiary: "#D1E3D8",
    onSurfaceTertiary: "#064E3B",
    surfaceInverse: "#064E3B",
    onSurfaceInverse: "#F8FAF9",
    brand: "#059669",
    brandPrimary: "#059669",
    onBrandPrimary: "#FFFFFF",
    brandSecondary: "#34D399",
    onBrandSecondary: "#064E3B",
    brandTertiary: "#A7F3D0",
    onBrandTertiary: "#064E3B",
    success: "#16A34A",
    onSuccess: "#FFFFFF",
    warning: "#D97706",
    onWarning: "#FFFFFF",
    error: "#DC2626",
    onError: "#FFFFFF",
    info: "#0F766E",
    onInfo: "#FFFFFF",
    border: "#D1D5DB",
    borderStrong: "#9CA3AF",
    divider: "#E5E7EB",
  },
  dark: {
    surface: "#0D1311",
    onSurface: "#F9FAFB",
    surfaceSecondary: "#1A2421",
    onSurfaceSecondary: "#A7F3D0",
    surfaceTertiary: "#273530",
    onSurfaceTertiary: "#D1E3D8",
    surfaceInverse: "#F8FAF9",
    onSurfaceInverse: "#0D1311",
    brand: "#10B981",
    brandPrimary: "#10B981",
    onBrandPrimary: "#022C22",
    brandSecondary: "#059669",
    onBrandSecondary: "#F8FAF9",
    brandTertiary: "#065F46",
    onBrandTertiary: "#F8FAF9",
    success: "#22C55E",
    onSuccess: "#000000",
    warning: "#F59E0B",
    onWarning: "#000000",
    error: "#EF4444",
    onError: "#000000",
    info: "#14B8A6",
    onInfo: "#000000",
    border: "#374151",
    borderStrong: "#4B5563",
    divider: "#1F2937",
  },
};

// Ringing screen always uses an urgent palette regardless of theme.
export const RING_COLORS = {
  bgTop: "#B91C1C",
  bgBottom: "#7C2D12",
  accent: "#FBBF24",
  onDark: "#FFF7ED",
  trackBg: "rgba(0,0,0,0.28)",
};

export const FONTS = {
  display: "SpaceGrotesk-Bold",
  displayMedium: "SpaceGrotesk-Medium",
  regular: "PlusJakartaSans-Regular",
  medium: "PlusJakartaSans-Medium",
  semibold: "PlusJakartaSans-SemiBold",
  bold: "PlusJakartaSans-Bold",
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  "2xl": 32,
  "3xl": 48,
};

export const RADIUS = {
  sm: 6,
  md: 12,
  lg: 20,
  pill: 999,
};

export const FONT_SIZE = {
  sm: 12,
  base: 14,
  lg: 16,
  xl: 20,
  "2xl": 24,
};
