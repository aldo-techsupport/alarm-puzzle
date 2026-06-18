import React, { useEffect, useRef } from "react";
import {
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  StyleSheet,
  View,
} from "react-native";

import { AppText } from "@/src/components/AppText";
import { useTheme } from "@/src/theme/ThemeContext";
import { FONTS, RADIUS, SPACING } from "@/src/theme/tokens";

const ITEM_HEIGHT = 64;
const VISIBLE = 3;
const PICKER_HEIGHT = ITEM_HEIGHT * VISIBLE;

interface WheelColumnProps {
  data: number[];
  value: number;
  onChange: (v: number) => void;
  testID?: string;
}

function WheelColumn({ data, value, onChange, testID }: WheelColumnProps) {
  const { colors } = useTheme();
  const listRef = useRef<FlatList<number>>(null);

  useEffect(() => {
    const idx = data.indexOf(value);
    if (idx >= 0) {
      requestAnimationFrame(() => {
        listRef.current?.scrollToOffset({
          offset: idx * ITEM_HEIGHT,
          animated: false,
        });
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const y = e.nativeEvent.contentOffset.y;
    let idx = Math.round(y / ITEM_HEIGHT);
    idx = Math.max(0, Math.min(data.length - 1, idx));
    const v = data[idx];
    if (v !== value) onChange(v);
  };

  return (
    <FlatList
      ref={listRef}
      testID={testID}
      data={data}
      keyExtractor={(it) => String(it)}
      showsVerticalScrollIndicator={false}
      snapToInterval={ITEM_HEIGHT}
      decelerationRate="fast"
      style={{ height: PICKER_HEIGHT, width: 90 }}
      getItemLayout={(_, index) => ({
        length: ITEM_HEIGHT,
        offset: ITEM_HEIGHT * index,
        index,
      })}
      contentContainerStyle={{ paddingVertical: ITEM_HEIGHT }}
      onMomentumScrollEnd={onEnd}
      renderItem={({ item }) => {
        const active = item === value;
        return (
          <View style={styles.item}>
            <AppText
              variant={active ? "display" : "displayMedium"}
              style={[
                styles.itemText,
                {
                  color: active ? colors.onSurface : colors.borderStrong,
                  opacity: active ? 1 : 0.5,
                },
              ]}
            >
              {String(item).padStart(2, "0")}
            </AppText>
          </View>
        );
      }}
    />
  );
}

interface WheelTimePickerProps {
  hour: number;
  minute: number;
  onChange: (hour: number, minute: number) => void;
}

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const MINUTES = Array.from({ length: 60 }, (_, i) => i);

export function WheelTimePicker({
  hour,
  minute,
  onChange,
}: WheelTimePickerProps) {
  const { colors } = useTheme();
  return (
    <View style={styles.wrap}>
      <View
        pointerEvents="none"
        style={[
          styles.highlight,
          { backgroundColor: colors.surfaceTertiary, borderColor: colors.brandPrimary },
        ]}
      />
      <View style={styles.columns}>
        <WheelColumn
          testID="time-picker-hour"
          data={HOURS}
          value={hour}
          onChange={(h) => onChange(h, minute)}
        />
        <AppText variant="display" style={[styles.colon, { color: colors.onSurface }]}>
          :
        </AppText>
        <WheelColumn
          testID="time-picker-minute"
          data={MINUTES}
          value={minute}
          onChange={(m) => onChange(hour, m)}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    height: PICKER_HEIGHT,
    justifyContent: "center",
    alignItems: "center",
  },
  columns: {
    flexDirection: "row",
    alignItems: "center",
  },
  colon: {
    fontSize: 44,
    marginHorizontal: SPACING.xs,
    marginBottom: 6,
  },
  highlight: {
    position: "absolute",
    height: ITEM_HEIGHT,
    left: SPACING.xl,
    right: SPACING.xl,
    borderRadius: RADIUS.lg,
    borderWidth: 1.5,
  },
  item: {
    height: ITEM_HEIGHT,
    alignItems: "center",
    justifyContent: "center",
  },
  itemText: {
    fontSize: 40,
    fontFamily: FONTS.display,
  },
});
