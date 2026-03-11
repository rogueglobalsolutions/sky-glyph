const BASE_URL = "http://192.168.1.88:3000";

// ─────────────────────────────────────────
// Hash password via backend
// ─────────────────────────────────────────
export const hashPassword = async (password: string): Promise<string | null> => {
  try {
    const res = await fetch(`${BASE_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    return data.hashedPassword;
  } catch (error) {
    console.error("hashPassword error:", error);
    return null;
  }
};

// ─────────────────────────────────────────
// Verify password on login
// ─────────────────────────────────────────
export const verifyPassword = async (
  password: string,
  hashedPassword: string
): Promise<boolean> => {
  try {
    const res = await fetch(`${BASE_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password, hashedPassword }),
    });
    return res.ok;
  } catch (error) {
    console.error("verifyPassword error:", error);
    return false;
  }
};

// ─────────────────────────────────────────
// Send OTP to email
// ─────────────────────────────────────────
export const sendOTP = async (email: string): Promise<boolean> => {
  try {
    const res = await fetch(`${BASE_URL}/auth/send-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    return true;
  } catch (error) {
    console.error("sendOTP error:", error);
    return false;
  }
};

// ─────────────────────────────────────────
// Verify OTP
// ─────────────────────────────────────────
export const verifyOTP = async (
  email: string,
  otp: string
): Promise<boolean> => {
  try {
    const res = await fetch(`${BASE_URL}/auth/verify-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, otp }),
    });
    return res.ok;
  } catch (error) {
    console.error("verifyOTP error:", error);
    return false;
  }
};
