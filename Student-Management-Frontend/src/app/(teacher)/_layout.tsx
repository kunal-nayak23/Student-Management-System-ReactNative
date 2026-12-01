import { Tabs } from "expo-router";
import { Text } from "react-native";
import { HeaderActions } from "../../components/HeaderActions";
import { useTheme } from "../../context/ThemeContext";

const icon = (emoji: string) => () => <Text style={{ fontSize: 20 }}>{emoji}</Text>;

export default function TeacherLayout() {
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
      <Tabs.Screen name="teacher-home" options={{ title: "Dashboard", tabBarIcon: icon("🏠") }} />
      <Tabs.Screen name="students" options={{ title: "Students", tabBarIcon: icon("🎓") }} />
      <Tabs.Screen name="award" options={{ title: "Award", tabBarIcon: icon("⭐") }} />
      <Tabs.Screen name="history" options={{ title: "History", tabBarIcon: icon("📜") }} />
    </Tabs>
  );
}
