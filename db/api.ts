import { supabase } from "./supabase";

// ─────────────────────────────────────────
// Register user via Supabase Auth
// ─────────────────────────────────────────
export const registerUser = async (
  name: string,
  username: string,
  email: string,
  password: string,
  date_of_birth: string
): Promise<{ success: boolean; error?: string }> => {
  try {
    // Check if username already taken
    const { data: existing } = await supabase
      .from("profiles")
      .select("id")
      .eq("username", username)
      .single();

    if (existing) {
      return { success: false, error: "Username is already taken." };
    }

    // Sign up via Supabase Auth
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { name, username, date_of_birth },
      },
    });

    if (error) return { success: false, error: error.message };

    // Update profiles table
    if (data.user) {
      await supabase.from("profiles").upsert({
        id: data.user.id,
        name,
        username,
        date_of_birth,
      });
    }

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
};

// ─────────────────────────────────────────
// Login via Supabase Auth
// ─────────────────────────────────────────
export const loginUser = async (
  email: string,
  password: string
): Promise<{ success: boolean; user?: any; error?: string }> => {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) return { success: false, error: "Invalid email or password." };

    // Get profile data
    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", data.user.id)
      .single();

    return {
      success: true,
      user: {
        id: data.user.id,
        email: data.user.email,
        name: profile?.name || "",
        username: profile?.username || "",
        date_of_birth: profile?.date_of_birth || "",
      },
    };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
};

// ─────────────────────────────────────────
// Send OTP for forgot password
// ─────────────────────────────────────────
export const sendResetOTP = async (
  email: string
): Promise<{ success: boolean; error?: string }> => {
  try {
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
};

// ─────────────────────────────────────────
// Verify OTP
// ─────────────────────────────────────────
export const verifyOTP = async (
  email: string,
  otp: string
): Promise<{ success: boolean; error?: string }> => {
  try {
    const { error } = await supabase.auth.verifyOtp({
      email,
      token: otp,
      type: "signup",
    });
    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
};

// ─────────────────────────────────────────
// Update password after OTP verified
// ─────────────────────────────────────────
export const updatePassword = async (
  newPassword: string
): Promise<{ success: boolean; error?: string }> => {
  try {
    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });
    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
};

// ─────────────────────────────────────────
// Logout
// ─────────────────────────────────────────
export const logoutUser = async (): Promise<void> => {
  await supabase.auth.signOut();
};