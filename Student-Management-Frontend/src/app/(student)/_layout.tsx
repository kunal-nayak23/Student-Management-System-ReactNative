import { Tabs } from "expo-router";
import { Text } from "react-native";
import { HeaderActions } from "../../components/HeaderActions";
import { useTheme } from "../../context/ThemeContext";

const icon = (emoji: string) => () => <Text style={{ fontSize: 20 }}>{emoji}</Text>;

export default function StudentLayout() {
  const { colors } = useTheme();
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.card },
        headerTintColor: colors.text,
        headerRight: () => <HeaderActions />,
        tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.border },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        sceneStyle: { backgroundColor: colors.background },
      }}
    >
      <Tabs.Screen name="home" options={{ title: "Dashboard", tabBarIcon: icon("🏠") }} />
      <Tabs.Screen name="leaderboard" options={{ title: "Leaderboard", tabBarIcon: icon("🏆") }} />
      <Tabs.Screen name="my-points" options={{ title: "My Points", tabBarIcon: icon("⭐") }} />
      <Tabs.Screen name="my-profile" options={{ title: "Profile", tabBarIcon: icon("👤") }} />
    </Tabs>
  );
}
