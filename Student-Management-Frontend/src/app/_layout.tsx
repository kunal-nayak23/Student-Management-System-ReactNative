import { Stack } from "expo-router";
import { ActivityIndicator, StatusBar, View } from "react-native";
import { Provider } from "react-redux";
import { store } from "../reduxStore";
import { AuthProvider, useAuth } from "../context/AuthProvider";
import { ThemeProvider, useTheme } from "../context/ThemeContext";

function NavLayout() {
  const { isStudent, isTeacher, isAuthenticated, isRestoring } = useAuth();
  const { colors, isDark } = useTheme();

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} backgroundColor={colors.background} />
      <Stack screenOptions={{ headerShown: false }}>
        {/* Route protection in the UI (the backend independently enforces roles with 401/403) */}
        <Stack.Protected guard={isStudent}>
          <Stack.Screen name="(student)" />
        </Stack.Protected>
        <Stack.Protected guard={isTeacher}>
          <Stack.Screen name="(teacher)" />
        </Stack.Protected>
        <Stack.Protected guard={!isAuthenticated}>
          <Stack.Screen name="(auth)" />
        </Stack.Protected>
      </Stack>
      {isRestoring ? (
        <View style={{ position: "absolute", top: 0, bottom: 0, left: 0, right: 0, alignItems: "center", justifyContent: "center", backgroundColor: colors.background }}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : null}
    </View>
  );
}

export default function RootLayout() {
  return (
    <Provider store={store}>
      <ThemeProvider>
        <AuthProvider>
          <NavLayout />
        </AuthProvider>
      </ThemeProvider>
    </Provider>
  );
}
