import { router, useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { Text, View } from "react-native";
import { LeaderboardRow } from "../../components/LeaderboardList";
import { Banner, Button, Card, EmptyState, H2, Loading, Muted, Screen } from "../../components/ui";
import { useAuth } from "../../context/AuthProvider";
import { useTheme } from "../../context/ThemeContext";
import { fetchLeaderboard } from "../../store/leaderboardSlice";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { fetchStudentProfile } from "../../store/studentSlice";

export default function StudentDashboard() {
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  const { colors } = useTheme();
  const student = useAppSelector((s) => s.student);
  const board = useAppSelector((s) => s.leaderboard);

  const load = useCallback(() => {
    dispatch(fetchStudentProfile());
    dispatch(fetchLeaderboard({ page: 0, size: 5, sortField: "totalPoints", sortDir: "desc", q: "" }));
  }, [dispatch]);

  // reload whenever the tab is shown, so points awarded meanwhile appear
  useFocusEffect(load);

  const profile = student.profile;
  const refreshing = student.status === "loading" || board.status === "loading";

  return (
    <Screen refreshing={refreshing && !!profile} onRefresh={load}>
      <Text style={{ color: colors.text, fontSize: 24, fontWeight: "800" }}>Hello, {user?.name} 👋</Text>
      <Muted style={{ marginBottom: 14 }}>Here is how you are doing.</Muted>
      <Banner type="error" message={student.error ?? board.error} />

      {!profile && student.status === "loading" ? <Loading label="Loading your dashboard…" /> : null}

      {profile ? (
        <View style={{ flexDirection: "row", gap: 12 }}>
          <Card style={{ flex: 1, alignItems: "center" }}>
            <Muted>Total points</Muted>
            <Text style={{ color: colors.primary, fontSize: 38, fontWeight: "900" }}>{profile.totalPoints}</Text>
          </Card>
          <Card style={{ flex: 1, alignItems: "center" }}>
            <Muted>Your rank</Muted>
            <Text style={{ color: colors.text, fontSize: 38, fontWeight: "900" }}>#{profile.rank}</Text>
            <Muted>of {profile.totalStudents}</Muted>
          </Card>
        </View>
      ) : null}

      <H2>Top students</H2>
      {board.items.length === 0 && board.status === "succeeded" ? (
        <EmptyState title="No students yet" message="Rankings appear once students register." />
      ) : (
        board.items.map((e) => <LeaderboardRow key={e.studentId} entry={e} highlight={e.studentId === profile?.studentId} />)
      )}
      <Button title="Open full leaderboard" variant="secondary" onPress={() => router.navigate("/leaderboard")} />
    </Screen>
  );
}
