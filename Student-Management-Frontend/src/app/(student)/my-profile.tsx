import { useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { Text, View } from "react-native";
import { Banner, Button, Card, H2, Loading, Muted, Screen } from "../../components/ui";
import { useAuth } from "../../context/AuthProvider";
import { useTheme } from "../../context/ThemeContext";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { fetchStudentProfile } from "../../store/studentSlice";
import { formatDate } from "../../utils/format";

function Row({ label, value }: { label: string; value: string }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between", paddingVertical: 8 }}>
      <Muted>{label}</Muted>
      <Text style={{ color: colors.text, fontWeight: "600", flexShrink: 1, textAlign: "right" }}>{value}</Text>
    </View>
  );
}

export default function MyProfile() {
  const dispatch = useAppDispatch();
  const { logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { profile, error, status } = useAppSelector((s) => s.student);

  const load = useCallback(() => {
    dispatch(fetchStudentProfile());
  }, [dispatch]);
  useFocusEffect(load);

  return (
    <Screen refreshing={status === "loading" && !!profile} onRefresh={load}>
      <Banner type="error" message={error} />
      {!profile && !error ? <Loading label="Loading profile…" /> : null}
      {profile ? (
        <Card>
          <H2>Personal profile</H2>
          <Row label="Name" value={profile.name} />
          <Row label="Email" value={profile.email} />
          <Row label="Role" value={profile.role} />
          <Row label="Student ID" value={String(profile.studentId)} />
          <Row label="Member since" value={formatDate(profile.joinedAt)} />
          <Row label="Points / rank" value={`${profile.totalPoints} pts · #${profile.rank} of ${profile.totalStudents}`} />
        </Card>
      ) : null}
      <Card>
        <H2>Settings</H2>
        <Button title={isDark ? "Switch to light mode" : "Switch to dark mode"} variant="secondary" onPress={toggleTheme} />
      </Card>
      <Button title="Log out" variant="danger" onPress={() => logout()} />
    </Screen>
  );
}
