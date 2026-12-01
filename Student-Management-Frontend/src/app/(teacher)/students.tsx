import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Text, View } from "react-native";
import { Banner, Button, Card, Chip, EmptyState, Loading, Muted, Pagination, Screen, TextField } from "../../components/ui";
import { useTheme } from "../../context/ThemeContext";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { fetchTeacherStudents } from "../../store/teacherSlice";
import type { SortDir, SortField } from "../../types/api";

const SORTS: { label: string; field: SortField; dir: SortDir }[] = [
  { label: "Points ↓", field: "totalPoints", dir: "desc" },
  { label: "Points ↑", field: "totalPoints", dir: "asc" },
  { label: "Name A–Z", field: "name", dir: "asc" },
];

export default function StudentList() {
  const dispatch = useAppDispatch();
  const { colors } = useTheme();
  const t = useAppSelector((s) => s.teacher);
  const [search, setSearch] = useState(t.studentsQuery.q);

  const load = useCallback(() => {
    dispatch(fetchTeacherStudents({ page: 0 }));
  }, [dispatch]);
  useFocusEffect(load);

  const busy = t.studentsStatus === "loading";

  return (
    <Screen refreshing={busy && t.students.length > 0} onRefresh={load}>
      <TextField label="Search students" value={search} onChangeText={setSearch} placeholder="Name or email" autoCapitalize="none" returnKeyType="search" onSubmitEditing={() => dispatch(fetchTeacherStudents({ page: 0, q: search }))} />
      <View style={{ flexDirection: "row", marginBottom: 8 }}>
        <Button title="Search" variant="secondary" onPress={() => dispatch(fetchTeacherStudents({ page: 0, q: search }))} style={{ flex: 1 }} />
        {t.studentsQuery.q ? (
          <Button title="Clear" variant="secondary" onPress={() => { setSearch(""); dispatch(fetchTeacherStudents({ page: 0, q: "" })); }} style={{ marginLeft: 8 }} />
        ) : null}
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
        {SORTS.map((s) => (
          <Chip key={s.label} label={s.label} selected={t.studentsQuery.sortField === s.field && t.studentsQuery.sortDir === s.dir} onPress={() => dispatch(fetchTeacherStudents({ page: 0, sortField: s.field, sortDir: s.dir }))} />
        ))}
      </View>
      <Banner type="error" message={t.studentsError} />
      {busy && t.students.length === 0 ? <Loading label="Loading students…" /> : null}
      {!busy && t.students.length === 0 && !t.studentsError ? (
        <EmptyState title="No students found" message={t.studentsQuery.q ? "Try a different search." : "No student has registered yet."} />
      ) : null}
      {t.students.map((s) => (
        <Card key={s.studentId} style={{ paddingVertical: 12 }}>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Text style={{ color: colors.muted, width: 40, fontWeight: "800" }}>#{s.rank}</Text>
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.text, fontWeight: "700", fontSize: 16 }}>{s.name}</Text>
              <Muted>{s.email}</Muted>
            </View>
            <Text style={{ color: colors.primary, fontWeight: "800", fontSize: 16 }}>{s.totalPoints} pts</Text>
          </View>
          <Button title="Award / adjust" variant="secondary" style={{ marginTop: 8, minHeight: 40 }} onPress={() => router.navigate({ pathname: "/award", params: { studentId: String(s.studentId), name: s.name } })} />
        </Card>
      ))}
      <Pagination page={t.studentsPage.page} totalPages={t.studentsPage.totalPages} totalElements={t.studentsPage.totalElements} disabled={busy} onChange={(p) => dispatch(fetchTeacherStudents({ page: p }))} />
    </Screen>
  );
}
