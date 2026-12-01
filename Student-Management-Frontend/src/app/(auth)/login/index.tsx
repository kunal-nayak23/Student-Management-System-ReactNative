import { router } from "expo-router";
import { useEffect, useState } from "react";
import { KeyboardAvoidingView, Platform } from "react-native";
import { Banner, Button, H1, Muted, Screen, TextField } from "../../../components/ui";
import { useAuth } from "../../../context/AuthProvider";
import { validateLogin, type FieldErrors } from "../../../utils/validation";

export default function Login() {
  const { login, isLoading, error, notice, clearMessages } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});

  // keep the "Account created" notice visible, but clear stale errors when leaving
  useEffect(() => () => clearMessages(), [clearMessages]);

  const submit = async () => {
    const found = validateLogin(email, password);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    // On success the root layout switches to the student / teacher area automatically.
    await login(email, password);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <Screen>
        <H1>Welcome back</H1>
        <Muted style={{ marginBottom: 16 }}>Log in with your email and password.</Muted>
        <Banner type="success" message={notice} />
        <Banner type="error" message={error} />
        <TextField label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" placeholder="you@example.com" error={errors.email} />
        <TextField label="Password" value={password} onChangeText={setPassword} secureTextEntry placeholder="Your password" error={errors.password} onSubmitEditing={submit} />
        <Button title="Log in" onPress={submit} loading={isLoading} />
        <Button title="Need an account? Register" variant="secondary" onPress={() => router.replace("/register")} />
      </Screen>
    </KeyboardAvoidingView>
  );
}
