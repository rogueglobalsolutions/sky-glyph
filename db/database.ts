import * as SQLite from "expo-sqlite";

const db = SQLite.openDatabaseSync("database.db");

// Initialize tables
export const initDatabase = () => {
  db.execSync(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      username TEXT NOT NULL UNIQUE,
      email TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      date_of_birth TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    );
  `);
};

// Register new user
export const registerUser = (
  name: string,
  username: string,
  email: string,
  password: string,
  date_of_birth: string
): boolean => {
  try {
    db.runSync(
      `INSERT INTO users (name, username, email, password, date_of_birth)
       VALUES (?, ?, ?, ?, ?)`,
      [name, username, email, password, date_of_birth]
    );
    return true;
  } catch (error) {
    console.error("Register error:", error);
    return false;
  }
};

// Login - check username and password
export const loginUser = (
  username: string,
  password: string
): object | null => {
  try {
    const user = db.getFirstSync(
      `SELECT id, name, username, email, date_of_birth, created_at
       FROM users WHERE username = ? AND password = ?`,
      [username, password]
    );
    return user ?? null;
  } catch (error) {
    console.error("Login error:", error);
    return null;
  }
};

// Check if username already exists
export const isUsernameTaken = (username: string): boolean => {
  try {
    const result = db.getFirstSync(
      `SELECT id FROM users WHERE username = ?`,
      [username]
    );
    return result !== null;
  } catch (error) {
    console.error("Username check error:", error);
    return false;
  }
};

// Check if email already exists
export const isEmailTaken = (email: string): boolean => {
  try {
    const result = db.getFirstSync(
      `SELECT id FROM users WHERE email = ?`,
      [email]
    );
    return result !== null;
  } catch (error) {
    console.error("Email check error:", error);
    return false;
  }
};

// Get user by ID
export const getUserById = (id: number): object | null => {
  try {
    const user = db.getFirstSync(
      `SELECT id, name, username, email, date_of_birth, created_at
       FROM users WHERE id = ?`,
      [id]
    );
    return user ?? null;
  } catch (error) {
    console.error("Get user error:", error);
    return null;
  }
};

export const getAllUsers = () => {
  const users = db.getAllSync(`SELECT * FROM users`);
  console.log("Users:", JSON.stringify(users, null, 2));
  return users;
};

export const getUserByUsername = (username: string): object | null => {
  try {
    const user = db.getFirstSync(
      `SELECT * FROM users WHERE username = ?`,
      [username]
    );
    return user ?? null;
  } catch (error) {
    console.error("Get user error:", error);
    return null;
  }
};

export const getUserByEmail = (email: string): object | null => {
  try {
    const user = db.getFirstSync(
      `SELECT * FROM users WHERE email = ?`,
      [email]
    );
    return user ?? null;
  } catch (error) {
    return null;
  }
};

export const updatePassword = (email: string, hashedPassword: string): boolean => {
  try {
    db.runSync(
      `UPDATE users SET password = ? WHERE email = ?`,
      [hashedPassword, email]
    );
    return true;
  } catch (error) {
    console.error("Update password error:", error);
    return false;
  }
};

export default db;
