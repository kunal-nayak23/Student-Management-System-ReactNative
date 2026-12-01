import { router } from "expo-router";
import { useEffect, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, Text, View } from "react-native";
import { Banner, Button, H1, Muted, Screen, TextField } from "../../../components/ui";
import { useAuth } from "../../../context/AuthProvider";
import { useTheme } from "../../../context/ThemeContext";
import type { Role } from "../../../types/api";
import { validateRegistration, type FieldErrors } from "../../../utils/validation";

const ROLES: { value: Role; title: string; text: string; icon: string }[] = [
  { value: "STUDENT", title: "Student", text: "See points and rank", icon: "🎒" },
  { value: "TEACHER", title: "Teacher", text: "Award points", icon: "🧑‍🏫" },
];

export default function Register() {
  const { colors } = useTheme();
  const { register, isLoading, error, fieldErrors, clearMessages } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState<Role | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});

  useEffect(() => () => clearMessages(), [clearMessages]);

  const submit = async () => {
    const found = validateRegistration({ name, email, password, confirmPassword, role });
    setErrors(found);
    if (Object.keys(found).length > 0 || !role) return;
    // NOTE: one object argument - this removes the starter's (email, name) vs (name, email) mix-up.
    const ok = await register({ name, email, password, confirmPassword, role });
    if (ok) router.replace("/login");
  };

  const merged = { ...fieldErrors, ...errors };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <Screen>
        <H1>Create your account</H1>
        <Muted style={{ marginBottom: 16 }}>Choose your role, then fill in your details.</Muted>
        <Banner type="error" message={error} />

        <Text style={{ color: colors.text, fontWeight: "600", marginBottom: 6 }}>I am a</Text>
        <View style={{ flexDirection: "row", gap: 10, marginBottom: 4 }}>
          {ROLES.map((r) => {
            const selected = role === r.value;
            return (
              <Pressable
                key={r.value}
                onPress={() => setRole(r.value)}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                style={{
                  flex: 1,
                  borderWidth: 2,
                  borderRadius: 12,
                  padding: 12,
                  alignItems: "center",
                  backgroundColor: selected ? colors.highlight : colors.card,
                  borderColor: selected ? colors.primary : colors.border,
                }}
              >
                <Text style={{ fontSize: 28 }}>{r.icon}</Text>
                <Text style={{ color: colors.text, fontWeight: "700" }}>{r.title}</Text>
                <Text style={{ color: colors.muted, fontSize: 12 }}>{r.text}</Text>
              </Pressable>
            );
          })}
        </View>
        {merged.role ? <Text style={{ color: colors.danger, fontSize: 13, marginBottom: 8 }}>{merged.role}</Text> : <View style={{ height: 12 }} />}

        <TextField label="Full name" value={name} onChangeText={setName} placeholder="Kunal Nayak" error={merged.name} />
        <TextField label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" placeholder="you@example.com" error={merged.email} />
        <TextField label="Password" value={password} onChangeText={setPassword} secureTextEntry placeholder="At least 8 characters, letter + digit" error={merged.password} />
        <TextField label="Confirm password" value={confirmPassword} onChangeText={setConfirmPassword} secureTextEntry placeholder="Repeat the password" error={merged.confirmPassword} />
        <Button title="Create account" onPress={submit} loading={isLoading} />
        <Button title="Already registered? Log in" variant="secondary" onPress={() => router.replace("/login")} />
      </Screen>
    </KeyboardAvoidingView>
  );
}
