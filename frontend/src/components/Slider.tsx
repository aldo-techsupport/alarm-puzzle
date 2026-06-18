import React, { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import {
  Gesture,
  GestureDetector,
} from "react-native-gesture-handler";
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";

import { useTheme } from "@/src/theme/ThemeContext";
import { RADIUS } from "@/src/theme/tokens";

interface SliderProps {
  value: number; // 0..1
  onChange: (v: number) => void;
  testID?: string;
}

const THUMB = 26;
const TRACK_H = 8;

export function Slider({ value, onChange, testID }: SliderProps) {
  const { colors } = useTheme();
  const [width, setWidth] = useState(0);
  const pos = useSharedValue(value);

  // keep shared value synced when prop changes externally (not during render)
  useEffect(() => {
    pos.value = value;
  }, [value, pos]);

  const usable = Math.max(0, width - THUMB);

  const setVal = (v: number) => {
    const clamped = Math.max(0, Math.min(1, v));
    onChange(clamped);
  };

  const pan = Gesture.Pan()
    .onBegin((e) => {
      if (usable <= 0) return;
      const v = (e.x - THUMB / 2) / usable;
      pos.value = Math.max(0, Math.min(1, v));
      runOnJS(setVal)(pos.value);
    })
    .onUpdate((e) => {
      if (usable <= 0) return;
      const v = (e.x - THUMB / 2) / usable;
      pos.value = Math.max(0, Math.min(1, v));
      runOnJS(setVal)(pos.value);
    });

  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: pos.value * usable }],
  }));
  const fillStyle = useAnimatedStyle(() => ({
    width: pos.value * usable + THUMB / 2,
  }));

  return (
    <GestureDetector gesture={pan}>
      <View
        testID={testID}
        style={styles.wrap}
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      >
        <View style={[styles.track, { backgroundColor: colors.surfaceTertiary }]} />
        <Animated.View
          style={[styles.fill, fillStyle, { backgroundColor: colors.brandPrimary }]}
        />
        <Animated.View
          style={[
            styles.thumb,
            thumbStyle,
            { backgroundColor: colors.brandPrimary, borderColor: colors.surface },
          ]}
        />
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  wrap: {
    height: THUMB + 16,
    justifyContent: "center",
  },
  track: {
    height: TRACK_H,
    borderRadius: RADIUS.pill,
  },
  fill: {
    position: "absolute",
    left: 0,
    height: TRACK_H,
    borderRadius: RADIUS.pill,
  },
  thumb: {
    position: "absolute",
    left: 0,
    width: THUMB,
    height: THUMB,
    borderRadius: THUMB / 2,
    borderWidth: 3,
  },
});
