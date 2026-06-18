import { Ionicons } from "@expo/vector-icons";
import { useAudioPlayer } from "expo-audio";
import * as DocumentPicker from "expo-document-picker";
import * as Haptics from "expo-haptics";
import React, { useCallback } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { AlarmSound } from "@/src/alarm/types";
import {
  BUILTIN_SOUNDS,
  resolveSoundSource,
} from "@/src/alarm/sounds";
import { AppText } from "@/src/components/AppText";
import { useTheme } from "@/src/theme/ThemeContext";
import { RADIUS, SPACING } from "@/src/theme/tokens";

interface SoundPickerProps {
  selected: AlarmSound;
  onSelect: (s: AlarmSound) => void;
  allowDevice?: boolean;
  previewVolume?: number;
}

export function SoundPicker({
  selected,
  onSelect,
  allowDevice = true,
  previewVolume = 1,
}: SoundPickerProps) {
  const { colors } = useTheme();
  const player = useAudioPlayer();

  const preview = useCallback(
    (sound: AlarmSound) => {
      try {
        player.replace(resolveSoundSource(sound));
        player.volume = previewVolume;
        player.loop = false;
        player.seekTo(0);
        player.play();
      } catch (e) {
        console.log("[SoundPicker] preview failed", e);
      }
    },
    [player, previewVolume],
  );

  const handleSelectBuiltin = (id: string) => {
    Haptics.selectionAsync();
    const sound: AlarmSound = { kind: "builtin", id };
    onSelect(sound);
    preview(sound);
  };

  const pickDevice = async () => {
    try {
      const res = await DocumentPicker.getDocumentAsync({
        type: "audio/*",
        copyToCacheDirectory: true,
      });
      if (!res.canceled && res.assets && res.assets[0]) {
        const asset = res.assets[0];
        const sound: AlarmSound = {
          kind: "uri",
          uri: asset.uri,
          name: asset.name ?? "Audio Perangkat",
        };
        onSelect(sound);
        preview(sound);
      }
    } catch (e) {
      console.log("[SoundPicker] device pick failed", e);
    }
  };

  const isSelected = (id: string) =>
    selected.kind === "builtin" && selected.id === id;

  return (
    <View style={{ gap: SPACING.sm }}>
      {BUILTIN_SOUNDS.map((s) => {
        const active = isSelected(s.id);
        return (
          <Pressable
            key={s.id}
            testID={`sound-option-${s.id}`}
            onPress={() => handleSelectBuiltin(s.id)}
            style={[
              styles.row,
              {
                backgroundColor: active
                  ? colors.brandPrimary
                  : colors.surfaceTertiary,
              },
            ]}
          >
            <Ionicons
              name={active ? "checkmark-circle" : "musical-note"}
              size={20}
              color={active ? colors.onBrandPrimary : colors.onSurfaceTertiary}
            />
            <AppText
              variant={active ? "bold" : "medium"}
              style={styles.rowText}
              color={active ? colors.onBrandPrimary : colors.onSurfaceTertiary}
            >
              {s.name}
            </AppText>
            <Ionicons
              name="play-circle"
              size={22}
              color={active ? colors.onBrandPrimary : colors.brandPrimary}
            />
          </Pressable>
        );
      })}

      {allowDevice && (
        <Pressable
          testID="sound-option-device"
          onPress={pickDevice}
          style={[
            styles.row,
            {
              backgroundColor:
                selected.kind === "uri"
                  ? colors.brandPrimary
                  : colors.surfaceTertiary,
            },
          ]}
        >
          <Ionicons
            name={selected.kind === "uri" ? "checkmark-circle" : "folder-open"}
            size={20}
            color={
              selected.kind === "uri"
                ? colors.onBrandPrimary
                : colors.onSurfaceTertiary
            }
          />
          <AppText
            variant={selected.kind === "uri" ? "bold" : "medium"}
            style={styles.rowText}
            color={
              selected.kind === "uri"
                ? colors.onBrandPrimary
                : colors.onSurfaceTertiary
            }
            numberOfLines={1}
          >
            {selected.kind === "uri" ? selected.name : "Pilih dari perangkat…"}
          </AppText>
          <Ionicons
            name="chevron-forward"
            size={20}
            color={
              selected.kind === "uri"
                ? colors.onBrandPrimary
                : colors.borderStrong
            }
          />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.md,
    paddingHorizontal: SPACING.lg,
    height: 52,
    borderRadius: RADIUS.md,
  },
  rowText: {
    flex: 1,
    fontSize: 15,
  },
});
