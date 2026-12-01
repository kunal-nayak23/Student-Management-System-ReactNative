import { useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { Text, View } from "react-native";
import { Banner, Card, EmptyState, Loading, Muted, Pagination, Screen } from "../../components/ui";
import { useTheme } from "../../context/ThemeContext";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { fetchHistory } from "../../store/teacherSlice";
import { formatDateTime, signed } from "../../utils/format";

export default function History() {
  const dispatch = useAppDispatch();
  const { colors } = useTheme();
  const t = useAppSelector((s) => s.teacher);

  const load = useCallback(() => {
    dispatch(fetchHistory({ page: 0 }));
  }, [dispatch]);
  useFocusEffect(load);

  const busy = t.historyStatus === "loading";

  return (
    <Screen refreshing={busy && t.history.length > 0} onRefresh={load}>
      <Banner type="error" message={t.historyError} />
      {busy && t.history.length === 0 ? <Loading label="Loading history…" /> : null}
      {!busy && t.history.length === 0 && !t.historyError ? (
        <EmptyState title="No transactions yet" message="Awarded and adjusted points will be listed here." />
      ) : null}
      {t.history.map((tx) => (
        <Card key={tx.id} style={{ paddingVertical: 12 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <Text style={{ color: colors.text, fontWeight: "700", fontSize: 16, flexShrink: 1 }}>{tx.studentName}</Text>
            <Text style={{ color: tx.points > 0 ? colors.success : colors.danger, fontWeight: "900", fontSize: 18 }}>{signed(tx.points)}</Text>
          </View>
          <Text style={{ color: colors.text, marginTop: 4 }}>{tx.reason}</Text>
          <Muted style={{ marginTop: 4 }}>By {tx.teacherName} · {formatDateTime(tx.createdAt)} · balance {tx.balanceAfter}</Muted>
        </Card>
      ))}
      <Pagination page={t.historyPage.page} totalPages={t.historyPage.totalPages} totalElements={t.historyPage.totalElements} disabled={busy} onChange={(p) => dispatch(fetchHistory({ page: p }))} />
    </Screen>
  );
}
