import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Banner, Button, H1, Muted } from "../../components/ui";
import { API_BASE_URL } from "../../config/env";
import { useAuth } from "../../context/AuthProvider";
import { useTheme } from "../../context/ThemeContext";

export default function Welcome() {
  const { colors, isDark, toggleTheme } = useTheme();
  const { notice } = useAuth();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background, padding: 24 }}>
      <View style={{ alignItems: "flex-end" }}>
        <Pressable onPress={toggleTheme} accessibilityLabel="Toggle light or dark theme" style={{ padding: 8 }}>
          <Text style={{ fontSize: 22 }}>{isDark ? "☀️" : "🌙"}</Text>
        </Pressable>
      </View>
      <View style={{ flex: 1, justifyContent: "center" }}>
        <Text style={{ fontSize: 64, textAlign: "center" }}>🎓</Text>
        <H1>Student Management System</H1>
        <Muted style={{ marginBottom: 24 }}>
          Track points, climb the leaderboard and celebrate progress. Teachers award points, students see their rank.
        </Muted>
        <Banner type="info" message={notice} />
        <Button title="Log in" onPress={() => router.push("/login")} />
        <Button title="Create an account" variant="secondary" onPress={() => router.push("/register")} />
      </View>
      <Text style={{ color: colors.muted, fontSize: 12, textAlign: "center" }}>Server: {API_BASE_URL}</Text>
    </SafeAreaView>
  );
}
