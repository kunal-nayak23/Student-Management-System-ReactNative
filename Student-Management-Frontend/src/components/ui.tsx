import { type ReactNode } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from "react-native";
import { useTheme } from "../context/ThemeContext";

/** Scrollable themed screen body with optional pull-to-refresh. */
export function Screen({
  children,
  refreshing,
  onRefresh,
  contentStyle,
}: {
  children: ReactNode;
  refreshing?: boolean;
  onRefresh?: () => void;
  contentStyle?: StyleProp<ViewStyle>;
}) {
  const { colors } = useTheme();
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={[styles.screen, contentStyle]}
      keyboardShouldPersistTaps="handled"
      refreshControl={
        onRefresh ? (
          <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={colors.primary} colors={[colors.primary]} />
        ) : undefined
      }
    >
      {children}
    </ScrollView>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }, style]}>{children}</View>
  );
}

export function H1({ children }: { children: ReactNode }) {
  const { colors } = useTheme();
  return <Text style={[styles.h1, { color: colors.text }]}>{children}</Text>;
}

export function H2({ children }: { children: ReactNode }) {
  const { colors } = useTheme();
  return <Text style={[styles.h2, { color: colors.text }]}>{children}</Text>;
}

export function Muted({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const { colors } = useTheme();
  return <Text style={[{ color: colors.muted, fontSize: 14 }, style as object]}>{children}</Text>;
}

type ButtonVariant = "primary" | "secondary" | "danger";

export function Button({
  title,
  onPress,
  variant = "primary",
  loading = false,
  disabled = false,
  style,
}: {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors } = useTheme();
  const bg = variant === "primary" ? colors.primary : variant === "danger" ? colors.danger : "transparent";
  const fg = variant === "primary" ? colors.primaryText : variant === "danger" ? "#FFFFFF" : colors.primary;
  const inactive = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={inactive}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: bg, borderColor: variant === "secondary" ? colors.primary : bg, opacity: inactive ? 0.55 : pressed ? 0.85 : 1 },
        style,
      ]}
    >
      {loading ? <ActivityIndicator color={fg} /> : <Text style={[styles.buttonText, { color: fg }]}>{title}</Text>}
    </Pressable>
  );
}

export function TextField({
  label,
  error,
  ...props
}: TextInputProps & { label: string; error?: string | null }) {
  const { colors } = useTheme();
  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
      <TextInput
        placeholderTextColor={colors.muted}
        {...props}
        style={[
          styles.input,
          { backgroundColor: colors.inputBackground, color: colors.text, borderColor: error ? colors.danger : colors.border },
          props.style,
        ]}
      />
      {error ? <Text style={[styles.fieldError, { color: colors.danger }]}>{error}</Text> : null}
    </View>
  );
}

/** Inline success / error message. */
export function Banner({ type, message }: { type: "error" | "success" | "info"; message?: string | null }) {
  const { colors } = useTheme();
  if (!message) return null;
  const bg = type === "error" ? colors.dangerBg : type === "success" ? colors.successBg : colors.highlight;
  const fg = type === "error" ? colors.danger : type === "success" ? colors.success : colors.text;
  return (
    <View accessibilityRole="alert" style={[styles.banner, { backgroundColor: bg, borderColor: fg }]}>
      <Text style={{ color: fg, fontSize: 14, fontWeight: "600" }}>{message}</Text>
    </View>
  );
}

export function Loading({ label }: { label?: string }) {
  const { colors } = useTheme();
  return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color={colors.primary} />
      {label ? <Text style={{ color: colors.muted, marginTop: 10 }}>{label}</Text> : null}
    </View>
  );
}

export function EmptyState({ title, message, actionLabel, onAction }: { title: string; message?: string; actionLabel?: string; onAction?: () => void }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.center, { paddingVertical: 36 }]}>
      <Text style={{ fontSize: 40 }}>📭</Text>
      <Text style={{ color: colors.text, fontSize: 17, fontWeight: "700", marginTop: 8 }}>{title}</Text>
      {message ? <Text style={{ color: colors.muted, textAlign: "center", marginTop: 4 }}>{message}</Text> : null}
      {actionLabel && onAction ? <Button title={actionLabel} onPress={onAction} variant="secondary" style={{ marginTop: 14 }} /> : null}
    </View>
  );
}

/** Small selectable pill (sort options, quick amounts). */
export function Chip({ label, selected, onPress }: { label: string; selected?: boolean; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        { backgroundColor: selected ? colors.primary : colors.card, borderColor: selected ? colors.primary : colors.border },
      ]}
    >
      <Text style={{ color: selected ? colors.primaryText : colors.text, fontWeight: "600", fontSize: 13 }}>{label}</Text>
    </Pressable>
  );
}

export function Pagination({
  page,
  totalPages,
  totalElements,
  onChange,
  disabled,
}: {
  page: number;
  totalPages: number;
  totalElements: number;
  onChange: (page: number) => void;
  disabled?: boolean;
}) {
  const { colors } = useTheme();
  if (totalPages <= 1) {
    return <Text style={{ color: colors.muted, textAlign: "center", marginTop: 8 }}>{totalElements} total</Text>;
  }
  return (
    <View style={styles.pagination}>
      <Button title="‹ Prev" variant="secondary" disabled={disabled || page <= 0} onPress={() => onChange(page - 1)} style={styles.pageButton} />
      <Text style={{ color: colors.text, fontWeight: "600" }}>
        Page {page + 1} of {totalPages}
      </Text>
      <Button title="Next ›" variant="secondary" disabled={disabled || page >= totalPages - 1} onPress={() => onChange(page + 1)} style={styles.pageButton} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { padding: 16, paddingBottom: 40, flexGrow: 1 },
  card: { borderWidth: 1, borderRadius: 14, padding: 16, marginBottom: 14 },
  h1: { fontSize: 26, fontWeight: "800", marginBottom: 6 },
  h2: { fontSize: 18, fontWeight: "700", marginBottom: 10 },
  button: { minHeight: 48, borderRadius: 12, borderWidth: 1.5, alignItems: "center", justifyContent: "center", paddingHorizontal: 18, marginVertical: 4 },
  buttonText: { fontSize: 16, fontWeight: "700" },
  label: { fontSize: 14, fontWeight: "600", marginBottom: 6 },
  input: { minHeight: 48, borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, fontSize: 16 },
  fieldError: { fontSize: 13, marginTop: 4 },
  banner: { borderWidth: 1, borderRadius: 10, padding: 12, marginBottom: 12 },
  center: { alignItems: "center", justifyContent: "center", padding: 20 },
  chip: { borderWidth: 1, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, marginRight: 8, marginBottom: 8 },
  pagination: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 8 },
  pageButton: { minHeight: 40, paddingHorizontal: 12 },
});
