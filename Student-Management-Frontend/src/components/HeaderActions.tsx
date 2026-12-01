import { Pressable, Text, View } from "react-native";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthProvider";

/** Theme toggle + logout, shown in every authenticated screen header. */
export function HeaderActions() {
  const { isDark, toggleTheme, colors } = useTheme();
  const { logout } = useAuth();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 6, paddingRight: 8 }}>
      <Pressable accessibilityLabel="Toggle light or dark theme" onPress={toggleTheme} style={{ padding: 8 }}>
        <Text style={{ fontSize: 20 }}>{isDark ? "☀️" : "🌙"}</Text>
      </Pressable>
      <Pressable accessibilityLabel="Log out" onPress={() => logout()} style={{ padding: 8 }}>
        <Text style={{ color: colors.primary, fontWeight: "700" }}>Logout</Text>
      </Pressable>
    </View>
  );
}
