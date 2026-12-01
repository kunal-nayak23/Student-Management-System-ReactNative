import { useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, Text, View } from "react-native";
import { Banner, Button, Card, Chip, H2, Muted, Screen, TextField } from "../../components/ui";
import { useTheme } from "../../context/ThemeContext";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { fetchLeaderboard } from "../../store/leaderboardSlice";
import { awardPoints, clearAwardResult, fetchHistory, fetchTeacherStudents } from "../../store/teacherSlice";
import { validateAward, type FieldErrors } from "../../utils/validation";

const QUICK = [5, 10, 25, 50];

export default function AwardPointsScreen() {
  const dispatch = useAppDispatch();
  const { colors } = useTheme();
  const params = useLocalSearchParams<{ studentId?: string }>();
  const t = useAppSelector((s) => s.teacher);

  const [studentId, setStudentId] = useState<number | null>(null);
  const [mode, setMode] = useState<"award" | "deduct">("award");
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});

  useFocusEffect(
    useCallback(() => {
      dispatch(fetchTeacherStudents({ page: 0, size: 50, sortField: "name", sortDir: "asc", q: "" }));
      dispatch(clearAwardResult());
    }, [dispatch]),
  );

  // student chosen from the Students list
  useEffect(() => {
    if (params.studentId) setStudentId(Number(params.studentId));
  }, [params.studentId]);

  const selected = t.students.find((s) => s.studentId === studentId);
  const submitting = t.awardStatus === "submitting";

  const submit = async () => {
    const found = validateAward({ studentId, amount, reason });
    setErrors(found);
    if (Object.keys(found).length > 0 || studentId == null) return;
    const n = Number(amount);
    const result = await dispatch(awardPoints({ studentId, points: mode === "award" ? n : -n, reason: reason.trim() }));
    if (awardPoints.fulfilled.match(result)) {
      setAmount("");
      setReason("");
      // authoritative refresh of every list that shows points / ranks
      dispatch(fetchTeacherStudents({ page: 0, size: 50, sortField: "name", sortDir: "asc", q: "" }));
      dispatch(fetchLeaderboard({ page: 0 }));
      dispatch(fetchHistory({ page: 0 }));
    }
  };

  const merged = { ...t.awardFieldErrors, ...errors };
  const last = t.lastAward;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <Screen>
        {last ? (
          <Banner
            type="success"
            message={`${last.points > 0 ? "Awarded" : "Deducted"} ${Math.abs(last.points)} points ${last.points > 0 ? "to" : "from"} ${last.studentName}. New total: ${last.newTotal} (rank #${last.newRank}).`}
          />
        ) : null}
        <Banner type="error" message={t.awardError} />

        <H2>1. Choose a student</H2>
        {t.students.length === 0 ? <Muted>No students registered yet.</Muted> : null}
        <View style={{ maxHeight: 220 }}>
          <Card style={{ padding: 6 }}>
            {t.students.map((s) => {
              const on = s.studentId === studentId;
              return (
                <Pressable key={s.studentId} onPress={() => setStudentId(s.studentId)} style={{ flexDirection: "row", justifyContent: "space-between", padding: 10, borderRadius: 8, backgroundColor: on ? colors.highlight : "transparent" }}>
                  <Text style={{ color: colors.text, fontWeight: on ? "800" : "500" }}>{on ? "● " : "○ "}{s.name}</Text>
                  <Text style={{ color: colors.muted }}>{s.totalPoints} pts</Text>
                </Pressable>
              );
            })}
          </Card>
        </View>
        {merged.studentId ? <Text style={{ color: colors.danger, marginBottom: 8 }}>{merged.studentId}</Text> : null}
        {selected ? <Muted style={{ marginBottom: 8 }}>Selected: {selected.name} (currently {selected.totalPoints} points)</Muted> : null}

        <H2>2. Points</H2>
        <View style={{ flexDirection: "row", marginBottom: 8 }}>
          <Chip label="➕ Award" selected={mode === "award"} onPress={() => setMode("award")} />
          <Chip label="➖ Deduct (adjust)" selected={mode === "deduct"} onPress={() => setMode("deduct")} />
        </View>
        <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
          {QUICK.map((q) => (
            <Chip key={q} label={String(q)} selected={amount === String(q)} onPress={() => setAmount(String(q))} />
          ))}
        </View>
        <TextField label="Number of points" value={amount} onChangeText={(v) => setAmount(v.replace(/[^0-9]/g, ""))} keyboardType="number-pad" placeholder="e.g. 30" error={merged.amount ?? merged.points} />
        <TextField label="Reason" value={reason} onChangeText={setReason} placeholder="e.g. Won the hackathon" error={merged.reason} />
        <Button title={mode === "award" ? "Award points" : "Deduct points"} onPress={submit} loading={submitting} variant={mode === "award" ? "primary" : "danger"} />
      </Screen>
    </KeyboardAvoidingView>
  );
}
