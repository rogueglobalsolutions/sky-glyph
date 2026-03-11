import { hashPassword, sendOTP, verifyOTP } from "@/db/api";
import { getUserByEmail, updatePassword } from "@/db/database";
import { router } from "expo-router";
import React, { useRef, useState } from "react";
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

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState("");
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Steps: "email" | "otp" | "newpassword" | "success"
  const [step, setStep] = useState<"email" | "otp" | "newpassword" | "success">("email");

  // OTP
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [otpLoading, setOtpLoading] = useState(false);
  const otpRefs = useRef<(TextInput | null)[]>([]);

  // New password
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmNewPassword, setShowConfirmNewPassword] = useState(false);

  // Step 1: Send OTP
  const handleSendOTP = async () => {
    if (!email.trim()) return;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      Alert.alert("Error", "Please enter a valid email address.");
      return;
    }

    setLoading(true);
    try {
      // Check if email exists in SQLite
      const user = getUserByEmail(email);
      if (!user) {
        Alert.alert("Error", "No account found with this email.");
        setLoading(false);
        return;
      }

      const sent = await sendOTP(email);
      if (!sent) {
        Alert.alert("Error", "Failed to send OTP. Please try again.");
        return;
      }
      setOtp(["", "", "", "", "", ""]);
      setStep("otp");
    } catch (error) {
      console.error("Send OTP error:", error);
      Alert.alert("Error", "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify OTP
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
      setStep("newpassword");
    } catch (error) {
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
      Alert.alert("Error", "Failed to resend OTP.");
    }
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

  // Step 3: Set new password
  const handleResetPassword = async () => {
    if (!newPassword || !confirmNewPassword) {
      Alert.alert("Error", "Please fill in all fields.");
      return;
    }
    if (newPassword.length < 6) {
      Alert.alert("Error", "Password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmNewPassword) {
      Alert.alert("Error", "Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const hashedPw = await hashPassword(newPassword);
      if (!hashedPw) {
        Alert.alert("Error", "Could not connect to server. Please try again.");
        return;
      }

      const success = updatePassword(email, hashedPw);
      if (success) {
        setStep("success");
      } else {
        Alert.alert("Error", "Failed to reset password. Please try again.");
      }
    } catch (error) {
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
        {/* Back button */}
        {step !== "success" && (
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backArrow}>{"<"}</Text>
          </TouchableOpacity>
        )}

        {/* Logo */}
        <View style={styles.logoContainer}>
          <Image source={require("@/constants/logo.png")} style={styles.logo} resizeMode="contain" />
        </View>

        <View style={styles.form}>

          {/* STEP 1: Email */}
          {step === "email" && (
            <>
              <View style={styles.header}>
                <Text style={styles.title}>Forgot Password?</Text>
                <Text style={styles.subtitle}>
                  Enter your registered email and we'll send you an OTP.
                </Text>
              </View>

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

              <TouchableOpacity
                style={[styles.submitButton, (!email.trim() || loading) && styles.submitDisabled]}
                activeOpacity={0.85}
                onPress={handleSendOTP}
                disabled={!email.trim() || loading}
              >
                {loading ? <ActivityIndicator color="#ffffff" /> : <Text style={styles.submitText}>Send OTP</Text>}
              </TouchableOpacity>

              <TouchableOpacity style={styles.backToLogin} onPress={() => router.push("/auth/login")}>
                <Text style={styles.backToLoginText}>
                  Remembered it? <Text style={styles.backToLoginBold}>Log in here.</Text>
                </Text>
              </TouchableOpacity>
            </>
          )}

          {/* STEP 2: OTP */}
          {step === "otp" && (
            <>
              <View style={styles.header}>
                <Text style={styles.title}>Enter OTP</Text>
                <Text style={styles.subtitle}>
                  We sent a 6-digit OTP to{"\n"}
                  <Text style={styles.emailHighlight}>{email}</Text>
                </Text>
              </View>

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

              <TouchableOpacity
                style={[styles.submitButton, otpLoading && styles.submitDisabled]}
                onPress={handleVerifyOTP}
                disabled={otpLoading}
              >
                {otpLoading ? <ActivityIndicator color="#ffffff" /> : <Text style={styles.submitText}>Verify OTP</Text>}
              </TouchableOpacity>

              <TouchableOpacity style={styles.backToLogin} onPress={handleResendOTP} disabled={otpLoading}>
                <Text style={styles.backToLoginText}>
                  Didn't receive it? <Text style={styles.backToLoginBold}>Resend OTP</Text>
                </Text>
              </TouchableOpacity>
            </>
          )}

          {/* STEP 3: New Password */}
          {step === "newpassword" && (
            <>
              <View style={styles.header}>
                <Text style={styles.title}>Reset Password</Text>
                <Text style={styles.subtitle}>Enter your new password below.</Text>
              </View>

              <Text style={styles.label}>NEW PASSWORD:</Text>
              <View style={[styles.input, styles.passwordWrapper, focusedField === "newpw" && styles.inputFocused]}>
                <TextInput
                  style={styles.passwordInput}
                  placeholder="Enter new password"
                  placeholderTextColor="#aab"
                  secureTextEntry={!showNewPassword}
                  value={newPassword}
                  onChangeText={setNewPassword}
                  onFocus={() => setFocusedField("newpw")}
                  onBlur={() => setFocusedField(null)}
                  editable={!loading}
                />
                <TouchableOpacity onPress={() => setShowNewPassword(!showNewPassword)}>
                  <Text style={styles.showToggle}>{showNewPassword ? "Hide" : "Show"}</Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.label}>CONFIRM PASSWORD:</Text>
              <View
                style={[
                  styles.input,
                  styles.passwordWrapper,
                  focusedField === "confirmpw" && styles.inputFocused,
                  confirmNewPassword.length > 0 && newPassword !== confirmNewPassword && styles.inputError,
                ]}
              >
                <TextInput
                  style={styles.passwordInput}
                  placeholder="Retype new password"
                  placeholderTextColor="#aab"
                  secureTextEntry={!showConfirmNewPassword}
                  value={confirmNewPassword}
                  onChangeText={setConfirmNewPassword}
                  onFocus={() => setFocusedField("confirmpw")}
                  onBlur={() => setFocusedField(null)}
                  editable={!loading}
                />
                <TouchableOpacity onPress={() => setShowConfirmNewPassword(!showConfirmNewPassword)}>
                  <Text style={styles.showToggle}>{showConfirmNewPassword ? "Hide" : "Show"}</Text>
                </TouchableOpacity>
              </View>
              {confirmNewPassword.length > 0 && newPassword !== confirmNewPassword && (
                <Text style={styles.errorText}>Passwords do not match</Text>
              )}

              <TouchableOpacity
                style={[styles.submitButton, loading && styles.submitDisabled]}
                onPress={handleResetPassword}
                disabled={loading}
              >
                {loading ? <ActivityIndicator color="#ffffff" /> : <Text style={styles.submitText}>Reset Password</Text>}
              </TouchableOpacity>
            </>
          )}

          {/* STEP 4: Success */}
          {step === "success" && (
            <View style={styles.successBox}>
              <Text style={styles.successIcon}>✅</Text>
              <Text style={styles.successTitle}>Password Reset!</Text>
              <Text style={styles.successMessage}>
                Your password has been updated successfully.
              </Text>
              <TouchableOpacity
                style={styles.submitButton}
                onPress={() => router.replace("/auth/login")}
              >
                <Text style={styles.submitText}>Back to Login</Text>
              </TouchableOpacity>
            </View>
          )}

        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#ffffff" },
  scrollContent: { paddingBottom: 120, minHeight: "100%" },
  backButton: { marginTop: 56, marginLeft: 24, width: 36, height: 36, justifyContent: "center" },
  backArrow: { fontSize: 22, color: "#0d1f4e", fontWeight: "600" },
  logoContainer: { alignItems: "center", marginTop: 0, marginBottom: -10 },
  logo: { width: 380, height: 180 },
  header: { alignItems: "center", marginBottom: 20, paddingHorizontal: 32 },
  title: { fontSize: 26, fontWeight: "800", color: "#0d1f4e", textAlign: "center", letterSpacing: 0.2, marginBottom: 10 },
  subtitle: { fontSize: 13, color: "#7a8aaa", textAlign: "center", lineHeight: 20 },
  emailHighlight: { color: "#1a4b9e", fontWeight: "700" },
  form: { paddingHorizontal: 28 },
  label: { fontSize: 11, fontWeight: "700", color: "#0d1f4e", letterSpacing: 1.5, marginBottom: 6, marginTop: 14 },
  input: { backgroundColor: "#e8eaf0", borderRadius: 10, height: 52, paddingHorizontal: 16, fontSize: 15, color: "#1a1a2e", borderWidth: 1.5, borderColor: "transparent" },
  inputFocused: { borderColor: "#1a4b9e", backgroundColor: "#dde6f7" },
  inputError: { borderColor: "#e53935", backgroundColor: "#fdecea" },
  errorText: { color: "#e53935", fontSize: 12, marginTop: 4, marginLeft: 4 },
  passwordWrapper: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16 },
  passwordInput: { flex: 1, fontSize: 15, color: "#1a1a2e", height: 52 },
  showToggle: { color: "#1a4b9e", fontSize: 13, fontWeight: "600" },
  submitButton: { backgroundColor: "#0d1f4e", borderRadius: 12, height: 54, alignItems: "center", justifyContent: "center", marginTop: 24 },
  submitDisabled: { backgroundColor: "#b0b8cc" },
  submitText: { color: "#ffffff", fontSize: 16, fontWeight: "700", letterSpacing: 0.5 },
  backToLogin: { alignItems: "center", marginTop: 20 },
  backToLoginText: { fontSize: 13, color: "#7a8aaa" },
  backToLoginBold: { color: "#1a4b9e", fontWeight: "700" },
  otpContainer: { flexDirection: "row", gap: 10, justifyContent: "center", marginTop: 24, marginBottom: 8 },
  otpInput: { width: 44, height: 54, borderRadius: 10, backgroundColor: "#e8eaf0", fontSize: 22, fontWeight: "700", color: "#0d1f4e", borderWidth: 1.5, borderColor: "transparent" },
  otpInputFilled: { borderColor: "#1a4b9e", backgroundColor: "#dde6f7" },
  successBox: { alignItems: "center", paddingVertical: 20 },
  successIcon: { fontSize: 56, marginBottom: 16 },
  successTitle: { fontSize: 22, fontWeight: "800", color: "#0d1f4e", marginBottom: 10 },
  successMessage: { fontSize: 14, color: "#7a8aaa", textAlign: "center", lineHeight: 22, marginBottom: 10 },
});