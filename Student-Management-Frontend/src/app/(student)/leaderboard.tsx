import { useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { View } from "react-native";
import { LeaderboardRow } from "../../components/LeaderboardList";
import { Banner, Chip, EmptyState, Loading, Muted, Pagination, Screen } from "../../components/ui";
import { fetchLeaderboard } from "../../store/leaderboardSlice";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { fetchStudentProfile } from "../../store/studentSlice";
import type { SortDir, SortField } from "../../types/api";

const SORTS: { label: string; field: SortField; dir: SortDir }[] = [
  { label: "Points ↓", field: "totalPoints", dir: "desc" },
  { label: "Points ↑", field: "totalPoints", dir: "asc" },
  { label: "Name A–Z", field: "name", dir: "asc" },
];

export default function LeaderboardScreen() {
  const dispatch = useAppDispatch();
  const board = useAppSelector((s) => s.leaderboard);
  const myId = useAppSelector((s) => s.student.profile?.studentId);

  const load = useCallback(
    () => {
      dispatch(fetchLeaderboard({ page: 0, size: 10, sortField: "totalPoints", sortDir: "desc", q: "" }));
      dispatch(fetchStudentProfile());
    },
    [dispatch],
  );
  useFocusEffect(load);

  const busy = board.status === "loading";

  return (
    <Screen refreshing={busy && board.items.length > 0} onRefresh={() => dispatch(fetchLeaderboard({ page: 0 }))}>
      <Muted style={{ marginBottom: 8 }}>Ranked by total points. Ties are ordered by name.</Muted>
      <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
        {SORTS.map((s) => (
          <Chip
            key={s.label}
            label={s.label}
            selected={board.sortField === s.field && board.sortDir === s.dir}
            onPress={() => dispatch(fetchLeaderboard({ page: 0, sortField: s.field, sortDir: s.dir }))}
          />
        ))}
      </View>
      <Banner type="error" message={board.error} />
      {busy && board.items.length === 0 ? <Loading label="Loading leaderboard…" /> : null}
      {board.status !== "loading" && board.items.length === 0 && !board.error ? (
        <EmptyState title="Nothing here yet" message="No students have joined the leaderboard." />
      ) : null}
      {board.items.map((e) => (
        <LeaderboardRow key={e.studentId} entry={e} highlight={e.studentId === myId} />
      ))}
      <Pagination
        page={board.page}
        totalPages={board.totalPages}
        totalElements={board.totalElements}
        disabled={busy}
        onChange={(p) => dispatch(fetchLeaderboard({ page: p }))}
      />
    </Screen>
  );
}
