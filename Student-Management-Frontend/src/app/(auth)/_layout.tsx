import { Stack } from "expo-router";
import { useTheme } from "../../context/ThemeContext";

export default function AuthLayout() {
  const { colors } = useTheme();
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.card },
        headerTintColor: colors.text,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="login/index" options={{ title: "Login" }} />
      <Stack.Screen name="register/index" options={{ title: "Create account" }} />
    </Stack>
  );
}
