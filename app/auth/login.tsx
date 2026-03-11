import { verifyPassword } from "@/db/api";
import { getUserByUsername } from "@/db/database";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function LoginScreen() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!username || !password) {
      Alert.alert("Error", "Please fill in all fields.");
      return;
    }

    setLoading(true);
    try {
      // Get user from SQLite by username
      const user = getUserByUsername(username);
      if (!user) {
        Alert.alert("Error", "Invalid username or password.");
        setLoading(false);
        return;
      }

      // Verify password via backend
      const isMatch = await verifyPassword(password, (user as any).password);
      if (!isMatch) {
        Alert.alert("Error", "Invalid username or password.");
        setLoading(false);
        return;
      }
      await AsyncStorage.setItem("currentUser", JSON.stringify(user));
      router.replace("/dashboard/home");

      // Success — redirect to dashboard
      router.replace("/dashboard/home");
    } catch (error) {
      console.error("Login error:", error);
      Alert.alert("Error", "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
    >
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        automaticallyAdjustKeyboardInsets={true}
        showsVerticalScrollIndicator={false}
      >
        {/* Logo */}
        <View style={styles.logoContainer}>
          <Image
            source={require("@/constants/logo.png")}
            style={styles.logo}
            resizeMode="contain"
          />
        </View>

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Welcome Back!</Text>
          <Text style={styles.subtitle}>Sign in to your account</Text>
        </View>

        {/* Form */}
        <View style={styles.form}>
          <Text style={styles.label}>USERNAME:</Text>
          <TextInput
            style={[styles.input, focusedField === "username" && styles.inputFocused]}
            placeholder="Enter your username"
            placeholderTextColor="#aab"
            value={username}
            onChangeText={setUsername}
            onFocus={() => setFocusedField("username")}
            onBlur={() => setFocusedField(null)}
            autoCapitalize="none"
            editable={!loading}
          />

          <Text style={styles.label}>PASSWORD:</Text>
          <View
            style={[
              styles.input,
              styles.passwordWrapper,
              focusedField === "password" && styles.inputFocused,
            ]}
          >
            <TextInput
              style={styles.passwordInput}
              placeholder="Enter your password"
              placeholderTextColor="#aab"
              secureTextEntry={!showPassword}
              value={password}
              onChangeText={setPassword}
              onFocus={() => setFocusedField("password")}
              onBlur={() => setFocusedField(null)}
              editable={!loading}
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
              <Text style={styles.showToggle}>
                {showPassword ? "Hide" : "Show"}
              </Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.forgotContainer}
            onPress={() => router.push("/auth/forgotpassword")}
          >
            <Text style={styles.forgotText}>Forgot Password?</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.loginButton, loading && styles.buttonDisabled]}
            activeOpacity={0.85}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text style={styles.loginText}>Log in</Text>
            )}
          </TouchableOpacity>

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or</Text>
            <View style={styles.dividerLine} />
          </View>

          <TouchableOpacity
            style={styles.signupButton}
            activeOpacity={0.85}
            onPress={() => router.push("/auth/signup")}
          >
            <Text style={styles.signupText}>Create an Account</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#ffffff" },
  scrollContent: { paddingBottom: 120, minHeight: "100%" },
  logoContainer: { alignItems: "center", marginTop: 10, marginBottom: -10 },
  logo: { width: 380, height: 200 },
  header: { alignItems: "center", marginBottom: 24, paddingHorizontal: 24 },
  title: { fontSize: 26, fontWeight: "800", color: "#0d1f4e", textAlign: "center", letterSpacing: 0.2, marginBottom: 6 },
  subtitle: { fontSize: 13, color: "#7a8aaa", textAlign: "center" },
  form: { paddingHorizontal: 28 },
  label: { fontSize: 11, fontWeight: "700", color: "#0d1f4e", letterSpacing: 1.5, marginBottom: 6, marginTop: 14 },
  input: { backgroundColor: "#e8eaf0", borderRadius: 10, height: 52, paddingHorizontal: 16, fontSize: 15, color: "#1a1a2e", borderWidth: 1.5, borderColor: "transparent" },
  inputFocused: { borderColor: "#1a4b9e", backgroundColor: "#dde6f7" },
  passwordWrapper: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16 },
  passwordInput: { flex: 1, fontSize: 15, color: "#1a1a2e", height: 52 },
  showToggle: { color: "#1a4b9e", fontSize: 13, fontWeight: "600" },
  forgotContainer: { alignSelf: "flex-end", marginTop: 8, marginBottom: 4 },
  forgotText: { color: "#1a4b9e", fontSize: 13, fontWeight: "600" },
  loginButton: { backgroundColor: "#0d1f4e", borderRadius: 12, height: 54, alignItems: "center", justifyContent: "center", marginTop: 20 },
  buttonDisabled: { backgroundColor: "#b0b8cc" },
  loginText: { color: "#ffffff", fontSize: 16, fontWeight: "700", letterSpacing: 0.5 },
  divider: { flexDirection: "row", alignItems: "center", marginVertical: 20, gap: 10 },
  dividerLine: { flex: 1, height: 1, backgroundColor: "#e0e0e0" },
  dividerText: { color: "#aab", fontSize: 13 },
  signupButton: { borderRadius: 12, height: 54, alignItems: "center", justifyContent: "center", borderWidth: 2, borderColor: "#0d1f4e" },
  signupText: { color: "#0d1f4e", fontSize: 16, fontWeight: "700", letterSpacing: 0.5 },
});