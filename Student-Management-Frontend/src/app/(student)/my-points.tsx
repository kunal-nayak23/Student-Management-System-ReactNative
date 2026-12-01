import { useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { Text, View } from "react-native";
import { Banner, Card, H2, Loading, Muted, Screen } from "../../components/ui";
import { useTheme } from "../../context/ThemeContext";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { fetchStanding } from "../../store/studentSlice";

export default function MyPoints() {
  const dispatch = useAppDispatch();
  const { colors } = useTheme();
  const { standing, error, status } = useAppSelector((s) => s.student);

  const load = useCallback(() => {
    dispatch(fetchStanding());
  }, [dispatch]);
  useFocusEffect(load);

  return (
    <Screen refreshing={status === "loading" && !!standing} onRefresh={load}>
      <Banner type="error" message={error} />
      {!standing && !error ? <Loading label="Loading your points…" /> : null}
      {standing ? (
        <>
          <Card style={{ alignItems: "center", paddingVertical: 28 }}>
            <Muted>Your total points</Muted>
            <Text style={{ color: colors.primary, fontSize: 64, fontWeight: "900" }}>{standing.totalPoints}</Text>
          </Card>
          <View style={{ flexDirection: "row", gap: 12 }}>
            <Card style={{ flex: 1, alignItems: "center" }}>
              <Muted>Current rank</Muted>
              <Text style={{ color: colors.text, fontSize: 32, fontWeight: "800" }}>#{standing.rank}</Text>
            </Card>
            <Card style={{ flex: 1, alignItems: "center" }}>
              <Muted>Students ranked</Muted>
              <Text style={{ color: colors.text, fontSize: 32, fontWeight: "800" }}>{standing.totalStudents}</Text>
            </Card>
          </View>
          <Card>
            <H2>How ranking works</H2>
            <Muted>Students are ordered by total points (highest first). If points are equal, the name in alphabetical order decides, so the order is always the same.</Muted>
          </Card>
        </>
      ) : null}
    </Screen>
  );
}
