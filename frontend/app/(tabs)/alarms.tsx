import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import {
  FlatList,
  Pressable,
  StyleSheet,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAlarms } from "@/src/alarm/AlarmContext";
import { Alarm } from "@/src/alarm/types";
import { AlarmCard } from "@/src/components/AlarmCard";
import { AppText } from "@/src/components/AppText";
import { useTheme } from "@/src/theme/ThemeContext";
import { RADIUS, SPACING } from "@/src/theme/tokens";

function nextOccurrence(a: Alarm, from: Date): number {
  const base = new Date(from);
  for (let i = 0; i < 8; i++) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    d.setHours(a.hour, a.minute, 0, 0);
    if (d.getTime() <= from.getTime()) continue;
    const day = d.getDay();
    if (a.repeatDays.length === 0 || a.repeatDays.includes(day)) {
      return d.getTime();
    }
  }
  return Infinity;
}

function formatCountdown(ms: number): string {
  const totalMin = Math.round(ms / 60000);
  const days = Math.floor(totalMin / (60 * 24));
  const hours = Math.floor((totalMin % (60 * 24)) / 60);
  const mins = totalMin % 60;
  const parts: string[] = [];
  if (days > 0) parts.push(`${days} hari`);
  if (hours > 0) parts.push(`${hours} jam`);
  parts.push(`${mins} menit`);
  return parts.join(" ");
}

export default function AlarmsScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { alarms, toggleAlarm } = useAlarms();
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(t);
  }, []);

  const nextInfo = useMemo(() => {
    const enabled = alarms.filter((a) => a.enabled);
    if (enabled.length === 0) return null;
    let best = Infinity;
    for (const a of enabled) {
      const t = nextOccurrence(a, new Date(now));
      if (t < best) best = t;
    }
    if (!isFinite(best)) return null;
    return formatCountdown(best - now);
  }, [alarms, now]);

  const sorted = useMemo(
    () =>
      [...alarms].sort((a, b) => a.hour * 60 + a.minute - (b.hour * 60 + b.minute)),
    [alarms],
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.surface }]}>
      <View style={[styles.header, { paddingTop: insets.top + SPACING.md }]}>
        <View>
          <AppText variant="bold" style={styles.title} color={colors.onSurface}>
            Alarm Pintar
          </AppText>
          <AppText variant="medium" style={styles.subtitle} color={colors.onSurfaceSecondary}>
            {nextInfo
              ? `Alarm berikutnya dalam ${nextInfo}`
              : "Belum ada alarm aktif"}
          </AppText>
        </View>
      </View>

      <FlatList
        data={sorted}
        keyExtractor={(it) => it.id}
        contentContainerStyle={{
          padding: SPACING.lg,
          paddingBottom: insets.bottom + 120,
          flexGrow: 1,
        }}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <AlarmCard
            alarm={item}
            onPress={() =>
              router.push({ pathname: "/alarm/edit", params: { id: item.id } })
            }
            onToggle={() => toggleAlarm(item.id)}
          />
        )}
        ListEmptyComponent={
          <View style={styles.empty} testID="empty-state">
            <View
              style={[styles.emptyIcon, { backgroundColor: colors.surfaceSecondary }]}
            >
              <Ionicons name="moon" size={56} color={colors.brandPrimary} />
            </View>
            <AppText variant="bold" style={styles.emptyTitle} color={colors.onSurface}>
              Belum ada alarm
            </AppText>
            <AppText
              variant="regular"
              style={styles.emptyText}
              color={colors.onSurfaceSecondary}
            >
              Tambahkan alarm pertamamu. Untuk mematikannya kamu harus
              menyelesaikan teka-teki!
            </AppText>
          </View>
        }
      />

      <Pressable
        testID="add-alarm-fab"
        onPress={() => router.push("/alarm/edit")}
        style={[
          styles.fab,
          {
            backgroundColor: colors.brandPrimary,
            bottom: insets.bottom + SPACING.lg,
          },
        ]}
      >
        <Ionicons name="add" size={32} color={colors.onBrandPrimary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.md,
  },
  title: { fontSize: 28 },
  subtitle: { fontSize: 14, marginTop: 4 },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: SPACING["3xl"],
    paddingHorizontal: SPACING.xl,
  },
  emptyIcon: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: SPACING.xl,
  },
  emptyTitle: { fontSize: 20, marginBottom: SPACING.sm },
  emptyText: { fontSize: 14, textAlign: "center", lineHeight: 21 },
  fab: {
    position: "absolute",
    right: SPACING.xl,
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    elevation: 6,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
});
