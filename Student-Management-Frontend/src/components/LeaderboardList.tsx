import { StyleSheet, Text, View } from "react-native";
import { useTheme } from "../context/ThemeContext";
import type { LeaderboardEntry } from "../types/api";

const medal = (rank: number) => (rank === 1 ? "🥇" : rank === 2 ? "🥈" : rank === 3 ? "🥉" : null);

export function LeaderboardRow({ entry, highlight }: { entry: LeaderboardEntry; highlight?: boolean }) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.row,
        { backgroundColor: highlight ? colors.highlight : colors.card, borderColor: highlight ? colors.primary : colors.border },
      ]}
    >
      <Text style={[styles.rank, { color: colors.text }]}>{medal(entry.rank) ?? `#${entry.rank}`}</Text>
      <View style={{ flex: 1 }}>
        <Text style={{ color: colors.text, fontSize: 16, fontWeight: "700" }} numberOfLines={1}>
          {entry.name}
          {highlight ? "  (you)" : ""}
        </Text>
      </View>
      <Text style={{ color: colors.primary, fontSize: 17, fontWeight: "800" }}>{entry.totalPoints} pts</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", borderWidth: 1, borderRadius: 12, padding: 12, marginBottom: 8 },
  rank: { width: 48, fontSize: 18, fontWeight: "800" },
});
