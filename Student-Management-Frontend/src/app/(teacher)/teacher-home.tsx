import { router, useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { Text, View } from "react-native";
import { LeaderboardRow } from "../../components/LeaderboardList";
import { Banner, Button, Card, EmptyState, H2, Muted, Screen } from "../../components/ui";
import { useAuth } from "../../context/AuthProvider";
import { useTheme } from "../../context/ThemeContext";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { fetchLeaderboard } from "../../store/leaderboardSlice";
import { fetchHistory } from "../../store/teacherSlice";
import { formatDateTime, signed } from "../../utils/format";

export default function TeacherDashboard() {
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  const { colors } = useTheme();
  const board = useAppSelector((s) => s.leaderboard);
  const teacher = useAppSelector((s) => s.teacher);

  const load = useCallback(() => {
    dispatch(fetchLeaderboard({ page: 0, size: 5, sortField: "totalPoints", sortDir: "desc", q: "" }));
    dispatch(fetchHistory({ page: 0, size: 3 }));
  }, [dispatch]);
  useFocusEffect(load);

  return (
    <Screen refreshing={board.status === "loading" && board.items.length > 0} onRefresh={load}>
      <Text style={{ color: colors.text, fontSize: 24, fontWeight: "800" }}>Welcome, {user?.name}</Text>
      <Muted style={{ marginBottom: 14 }}>Teacher dashboard</Muted>
      <Banner type="error" message={board.error ?? teacher.historyError} />

      <View style={{ flexDirection: "row", gap: 12 }}>
        <Card style={{ flex: 1, alignItems: "center" }}>
          <Muted>Total students</Muted>
          <Text style={{ color: colors.primary, fontSize: 38, fontWeight: "900" }}>{board.totalElements}</Text>
        </Card>
        <Card style={{ flex: 1, alignItems: "center" }}>
          <Muted>Transactions</Muted>
          <Text style={{ color: colors.text, fontSize: 38, fontWeight: "900" }}>{teacher.historyPage.totalElements}</Text>
        </Card>
      </View>
      <Button title="Award or adjust points" onPress={() => router.navigate("/award")} />

      <H2>Leaderboard (top 5)</H2>
      {board.items.length === 0 && board.status === "succeeded" ? (
        <EmptyState title="No students yet" message="Students appear here after they register." />
      ) : (
        board.items.map((e) => <LeaderboardRow key={e.studentId} entry={e} />)
      )}

      <H2>Latest transactions</H2>
      {teacher.history.length === 0 && teacher.historyStatus === "succeeded" ? (
        <Muted>No points have been awarded yet.</Muted>
      ) : (
        teacher.history.map((t) => (
          <Card key={t.id} style={{ paddingVertical: 10 }}>
            <Text style={{ color: t.points > 0 ? colors.success : colors.danger, fontWeight: "800" }}>
              {signed(t.points)} · {t.studentName}
            </Text>
            <Muted>{t.reason} · {formatDateTime(t.createdAt)}</Muted>
          </Card>
        ))
      )}
    </Screen>
  );
}
