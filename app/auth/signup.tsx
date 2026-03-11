import { hashPassword, sendOTP, verifyOTP } from "@/db/api";
import { isEmailTaken, isUsernameTaken, registerUser } from "@/db/database";
import { router } from "expo-router";
import React, { useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function SignupScreen() {
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [dob, setDob] = useState("");
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // OTP Modal
  const [otpModalVisible, setOtpModalVisible] = useState(false);
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [otpLoading, setOtpLoading] = useState(false);
  const [pendingHashedPassword, setPendingHashedPassword] = useState("");
  const otpRefs = useRef<(TextInput | null)[]>([]);

  const formatDOB = (text: string) => {
    const cleaned = text.replace(/\D/g, "");
    let formatted = cleaned;
    if (cleaned.length >= 3 && cleaned.length <= 4) {
      formatted = `${cleaned.slice(0, 2)}/${cleaned.slice(2)}`;
    } else if (cleaned.length >= 5) {
      formatted = `${cleaned.slice(0, 2)}/${cleaned.slice(2, 4)}/${cleaned.slice(4, 8)}`;
    }
    setDob(formatted);
  };

  const handleOtpChange = (value: string, index: number) => {
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    if (value && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === "Backspace" && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleSignup = async () => {
    if (!name || !username || !email || !password || !confirmPassword || !dob) {
      Alert.alert("Error", "Please fill in all fields.");
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert("Error", "Passwords do not match.");
      return;
    }
    if (password.length < 6) {
      Alert.alert("Error", "Password must be at least 6 characters.");
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      Alert.alert("Error", "Please enter a valid email address.");
      return;
    }

    setLoading(true);
    try {
      if (isUsernameTaken(username)) {
        Alert.alert("Error", "Username is already taken.");
        return;
      }
      if (isEmailTaken(email)) {
        Alert.alert("Error", "Email is already registered.");
        return;
      }

      // Hash password
      const hashedPw = await hashPassword(password);
      if (!hashedPw) {
        Alert.alert("Error", "Could not connect to server. Please try again.");
        return;
      }
      setPendingHashedPassword(hashedPw);

      // Send OTP to email
      const otpSent = await sendOTP(email);
      if (!otpSent) {
        Alert.alert("Error", "Failed to send OTP. Please check your email.");
        return;
      }

      // Show OTP modal
      setOtp(["", "", "", "", "", ""]);
      setOtpModalVisible(true);
    } catch (error) {
      console.error("Signup error:", error);
      Alert.alert("Error", "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    const otpCode = otp.join("");
    if (otpCode.length < 6) {
      Alert.alert("Error", "Please enter the complete 6-digit OTP.");
      return;
    }

    setOtpLoading(true);
    try {
      const verified = await verifyOTP(email, otpCode);
      if (!verified) {
        Alert.alert("Error", "Invalid or expired OTP. Please try again.");
        return;
      }

      // Save user to SQLite
      const success = registerUser(name, username, email, pendingHashedPassword, dob);
      if (success) {
        setOtpModalVisible(false);
        Alert.alert("Success", "Account created successfully!", [
          { text: "OK", onPress: () => router.replace("/auth/login") },
        ]);
      } else {
        Alert.alert("Error", "Failed to create account. Please try again.");
      }
    } catch (error) {
      console.error("OTP verify error:", error);
      Alert.alert("Error", "Something went wrong. Please try again.");
    } finally {
      setOtpLoading(false);
    }
  };

  const handleResendOTP = async () => {
    setOtpLoading(true);
    const sent = await sendOTP(email);
    setOtpLoading(false);
    if (sent) {
      Alert.alert("Success", "A new OTP has been sent to your email.");
      setOtp(["", "", "", "", "", ""]);
      otpRefs.current[0]?.focus();
    } else {
      Alert.alert("Error", "Failed to resend OTP. Please try again.");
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
          <Text style={styles.title}>Create New Account</Text>
          <TouchableOpacity onPress={() => router.push("/auth/login")}>
            <Text style={styles.loginLink}>
              Already Registered?{" "}
              <Text style={styles.loginLinkBold}>Log in here.</Text>
            </Text>
          </TouchableOpacity>
        </View>

        {/* Form */}
        <View style={styles.form}>
          <Text style={styles.label}>NAME:</Text>
          <TextInput
            style={[styles.input, focusedField === "name" && styles.inputFocused]}
            placeholder="Enter your name"
            placeholderTextColor="#aab"
            value={name}
            onChangeText={setName}
            onFocus={() => setFocusedField("name")}
            onBlur={() => setFocusedField(null)}
            autoCapitalize="words"
            editable={!loading}
          />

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

          <Text style={styles.label}>EMAIL:</Text>
          <TextInput
            style={[styles.input, focusedField === "email" && styles.inputFocused]}
            placeholder="Enter your email"
            placeholderTextColor="#aab"
            value={email}
            onChangeText={setEmail}
            onFocus={() => setFocusedField("email")}
            onBlur={() => setFocusedField(null)}
            keyboardType="email-address"
            autoCapitalize="none"
            editable={!loading}
          />

          <Text style={styles.label}>PASSWORD:</Text>
          <View style={[styles.input, styles.passwordWrapper, focusedField === "password" && styles.inputFocused]}>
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
              <Text style={styles.showToggle}>{showPassword ? "Hide" : "Show"}</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.label}>CONFIRM PASSWORD:</Text>
          <View
            style={[
              styles.input,
              styles.passwordWrapper,
              focusedField === "confirmPassword" && styles.inputFocused,
              confirmPassword.length > 0 && password !== confirmPassword && styles.inputError,
            ]}
          >
            <TextInput
              style={styles.passwordInput}
              placeholder="Retype your password"
              placeholderTextColor="#aab"
              secureTextEntry={!showConfirmPassword}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              onFocus={() => setFocusedField("confirmPassword")}
              onBlur={() => setFocusedField(null)}
              editable={!loading}
            />
            <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
              <Text style={styles.showToggle}>{showConfirmPassword ? "Hide" : "Show"}</Text>
            </TouchableOpacity>
          </View>
          {confirmPassword.length > 0 && password !== confirmPassword && (
            <Text style={styles.errorText}>Passwords do not match</Text>
          )}

          <Text style={styles.label}>DATE OF BIRTH:</Text>
          <TextInput
            style={[styles.input, focusedField === "dob" && styles.inputFocused]}
            placeholder="DD / MM / YYYY"
            placeholderTextColor="#aab"
            value={dob}
            onChangeText={formatDOB}
            onFocus={() => setFocusedField("dob")}
            onBlur={() => setFocusedField(null)}
            keyboardType="numeric"
            maxLength={10}
            editable={!loading}
          />

          <TouchableOpacity
            style={[styles.signupButton, loading && styles.signupDisabled]}
            activeOpacity={0.85}
            onPress={handleSignup}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text style={styles.signupText}>Sign up</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* OTP Modal */}
      <Modal
        visible={otpModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setOtpModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            {/* Logo */}
            <Image
              source={require("@/constants/logo.png")}
              style={styles.modalLogo}
              resizeMode="contain"
            />

            <Text style={styles.modalTitle}>Verify Your Email</Text>
            <Text style={styles.modalSubtitle}>
              We sent a 6-digit OTP to{"\n"}
              <Text style={styles.modalEmail}>{email}</Text>
            </Text>

            {/* OTP Fields */}
            <View style={styles.otpContainer}>
              {otp.map((digit, index) => (
                <TextInput
                  key={index}
                  ref={(ref) => { otpRefs.current[index] = ref; }}
                  style={[styles.otpInput, digit && styles.otpInputFilled]}
                  value={digit}
                  onChangeText={(val) => handleOtpChange(val.replace(/\D/g, "").slice(-1), index)}
                  onKeyPress={(e) => handleOtpKeyPress(e, index)}
                  keyboardType="numeric"
                  maxLength={1}
                  textAlign="center"
                  editable={!otpLoading}
                />
              ))}
            </View>

            {/* Verify Button */}
            <TouchableOpacity
              style={[styles.verifyButton, otpLoading && styles.signupDisabled]}
              onPress={handleVerifyOTP}
              disabled={otpLoading}
              activeOpacity={0.85}
            >
              {otpLoading ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <Text style={styles.verifyText}>Verify</Text>
              )}
            </TouchableOpacity>

            {/* Resend */}
            <TouchableOpacity onPress={handleResendOTP} disabled={otpLoading}>
              <Text style={styles.resendText}>
                Didn't receive it?{" "}
                <Text style={styles.resendLink}>Resend OTP</Text>
              </Text>
            </TouchableOpacity>

            {/* Cancel */}
            <TouchableOpacity
              onPress={() => setOtpModalVisible(false)}
              style={styles.cancelButton}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#ffffff" },
  scrollContent: { paddingBottom: 120, minHeight: "100%" },
  logoContainer: { alignItems: "center", marginTop: 10, marginBottom: -10 },
  logo: { width: 380, height: 200 },
  header: { alignItems: "center", marginBottom: 20, paddingHorizontal: 24 },
  title: { fontSize: 26, fontWeight: "800", color: "#0d1f4e", textAlign: "center", lineHeight: 38, letterSpacing: 0.2, marginBottom: 8 },
  loginLink: { fontSize: 13, color: "#7a8aaa", textAlign: "center" },
  loginLinkBold: { color: "#1a4b9e", fontWeight: "700" },
  form: { paddingHorizontal: 28 },
  label: { fontSize: 11, fontWeight: "700", color: "#0d1f4e", letterSpacing: 1.5, marginBottom: 6, marginTop: 14 },
  input: { backgroundColor: "#e8eaf0", borderRadius: 10, height: 52, paddingHorizontal: 16, fontSize: 15, color: "#1a1a2e", borderWidth: 1.5, borderColor: "transparent" },
  inputFocused: { borderColor: "#1a4b9e", backgroundColor: "#dde6f7" },
  inputError: { borderColor: "#e53935", backgroundColor: "#fdecea" },
  errorText: { color: "#e53935", fontSize: 12, marginTop: 4, marginLeft: 4 },
  passwordWrapper: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16 },
  passwordInput: { flex: 1, fontSize: 15, color: "#1a1a2e", height: 52 },
  showToggle: { color: "#1a4b9e", fontSize: 13, fontWeight: "600" },
  signupButton: { backgroundColor: "#0d1f4e", borderRadius: 12, height: 54, alignItems: "center", justifyContent: "center", marginTop: 28 },
  signupDisabled: { backgroundColor: "#b0b8cc" },
  signupText: { color: "#ffffff", fontSize: 16, fontWeight: "700", letterSpacing: 0.5 },

  // Modal
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "center", alignItems: "center", paddingHorizontal: 24 },
  modalCard: { backgroundColor: "#ffffff", borderRadius: 20, padding: 28, width: "100%", alignItems: "center" },
  modalLogo: { width: 200, height: 80, marginBottom: 8 },
  modalTitle: { fontSize: 22, fontWeight: "800", color: "#0d1f4e", marginBottom: 8 },
  modalSubtitle: { fontSize: 13, color: "#7a8aaa", textAlign: "center", lineHeight: 20, marginBottom: 24 },
  modalEmail: { color: "#1a4b9e", fontWeight: "700" },

  // OTP fields
  otpContainer: { flexDirection: "row", gap: 10, marginBottom: 24 },
  otpInput: { width: 44, height: 54, borderRadius: 10, backgroundColor: "#e8eaf0", fontSize: 22, fontWeight: "700", color: "#0d1f4e", borderWidth: 1.5, borderColor: "transparent" },
  otpInputFilled: { borderColor: "#1a4b9e", backgroundColor: "#dde6f7" },

  // Verify button
  verifyButton: { backgroundColor: "#0d1f4e", borderRadius: 12, height: 52, width: "100%", alignItems: "center", justifyContent: "center", marginBottom: 16 },
  verifyText: { color: "#ffffff", fontSize: 16, fontWeight: "700", letterSpacing: 0.5 },

  // Resend & Cancel
  resendText: { fontSize: 13, color: "#7a8aaa", marginBottom: 12 },
  resendLink: { color: "#1a4b9e", fontWeight: "700" },
  cancelButton: { marginTop: 4 },
  cancelText: { fontSize: 13, color: "#e53935", fontWeight: "600" },
});