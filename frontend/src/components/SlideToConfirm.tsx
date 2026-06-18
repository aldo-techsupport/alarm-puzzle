import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
import { StyleSheet, View } from "react-native";
import {
  Gesture,
  GestureDetector,
} from "react-native-gesture-handler";
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import { AppText } from "@/src/components/AppText";
import { RADIUS, RING_COLORS } from "@/src/theme/tokens";

const TRACK_HEIGHT = 72;
const THUMB = 60;
const PADDING = 6;

interface SlideToConfirmProps {
  label: string;
  onConfirm: () => void;
  trackWidth: number;
  testID?: string;
}

export function SlideToConfirm({
  label,
  onConfirm,
  trackWidth,
  testID,
}: SlideToConfirmProps) {
  const maxX = trackWidth - THUMB - PADDING * 2;
  const x = useSharedValue(0);
  const done = useSharedValue(false);

  const fire = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onConfirm();
  };

  const pan = Gesture.Pan()
    .onUpdate((e) => {
      if (done.value) return;
      x.value = Math.max(0, Math.min(maxX, e.translationX));
    })
    .onEnd(() => {
      if (done.value) return;
      if (x.value >= maxX * 0.85) {
        done.value = true;
        x.value = withTiming(maxX, { duration: 120 });
        runOnJS(fire)();
      } else {
        x.value = withSpring(0, { damping: 18 });
      }
    });

  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: x.value }],
  }));

  const fillStyle = useAnimatedStyle(() => ({
    width: x.value + THUMB + PADDING * 2,
  }));

  const labelStyle = useAnimatedStyle(() => ({
    opacity: 1 - x.value / (maxX * 0.7),
  }));

  return (
    <View
      testID={testID}
      style={[styles.track, { width: trackWidth, backgroundColor: RING_COLORS.trackBg }]}
    >
      <Animated.View style={[styles.fill, fillStyle]} />
      <Animated.View style={[styles.labelWrap, labelStyle]}>
        <AppText variant="bold" style={styles.label} color={RING_COLORS.onDark}>
          {label}
        </AppText>
      </Animated.View>
      <GestureDetector gesture={pan}>
        <Animated.View style={[styles.thumb, thumbStyle]}>
          <Ionicons name="chevron-forward" size={32} color={RING_COLORS.bgTop} />
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: TRACK_HEIGHT,
    borderRadius: RADIUS.pill,
    justifyContent: "center",
    overflow: "hidden",
  },
  fill: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: "rgba(251,191,36,0.35)",
    borderRadius: RADIUS.pill,
  },
  labelWrap: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    fontSize: 16,
    letterSpacing: 0.5,
  },
  thumb: {
    position: "absolute",
    left: PADDING,
    width: THUMB,
    height: THUMB,
    borderRadius: THUMB / 2,
    backgroundColor: RING_COLORS.accent,
    alignItems: "center",
    justifyContent: "center",
  },
});
