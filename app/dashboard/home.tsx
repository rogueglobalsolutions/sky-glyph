import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
    Image,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

export default function HomeScreen() {
  const [name, setName] = useState("");
  const [initials, setInitials] = useState("");

  useEffect(() => {
    const loadUser = async () => {
      try {
        const stored = await AsyncStorage.getItem("currentUser");
        if (stored) {
          const user = JSON.parse(stored);
          setName(user.name || user.username || "User");

          // Get initials from name
          const parts = (user.name || user.username || "U").split(" ");
          const ini = parts.map((p: string) => p[0]).slice(0, 2).join("").toUpperCase();
          setInitials(ini);
        }
      } catch (error) {
        console.error("Load user error:", error);
      }
    };
    loadUser();
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  const handleLogout = async () => {
    await AsyncStorage.removeItem("currentUser");
    router.replace("/auth/login");
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0d1f4e" />

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerGreeting}>{getGreeting()}, 👋</Text>
          <Text style={styles.headerName}>{name || "..."}</Text>
        </View>
        <TouchableOpacity style={styles.avatarContainer}>
          <Text style={styles.avatarText}>{initials || "?"}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Logo Card */}
        <View style={styles.logoCard}>
          <Image
            source={require("@/constants/logo.png")}
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={styles.logoTagline}>Where data takes flight, insight learns to soar.</Text>
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>128</Text>
            <Text style={styles.statLabel}>Reports</Text>
          </View>
          <View style={[styles.statCard, styles.statCardMiddle]}>
            <Text style={[styles.statValue, { color: "#ffffff" }]}>94%</Text>
            <Text style={[styles.statLabel, { color: "#7a9edc" }]}>Accuracy</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>12</Text>
            <Text style={styles.statLabel}>Active</Text>
          </View>
        </View>

        {/* Quick Actions */}
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsGrid}>
          <TouchableOpacity style={styles.actionCard}>
            <Text style={styles.actionIcon}>📊</Text>
            <Text style={styles.actionLabel}>Analytics</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionCard}>
            <Text style={styles.actionIcon}>📁</Text>
            <Text style={styles.actionLabel}>Reports</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionCard}>
            <Text style={styles.actionIcon}>🔔</Text>
            <Text style={styles.actionLabel}>Alerts</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionCard}>
            <Text style={styles.actionIcon}>⚙️</Text>
            <Text style={styles.actionLabel}>Settings</Text>
          </TouchableOpacity>
        </View>

        {/* Recent Activity */}
        <Text style={styles.sectionTitle}>Recent Activity</Text>
        <View style={styles.activityList}>
          {[
            { icon: "📈", title: "Report Generated", desc: "Monthly sales data compiled", time: "2 mins ago" },
            { icon: "✅", title: "Data Verified", desc: "Q3 financial records checked", time: "1 hour ago" },
            { icon: "🔄", title: "Sync Complete", desc: "All records up to date", time: "3 hours ago" },
            { icon: "📬", title: "New Insight", desc: "Revenue trend detected", time: "Yesterday" },
          ].map((item, index) => (
            <View key={index} style={styles.activityItem}>
              <View style={styles.activityIconBox}>
                <Text style={styles.activityIcon}>{item.icon}</Text>
              </View>
              <View style={styles.activityInfo}>
                <Text style={styles.activityTitle}>{item.title}</Text>
                <Text style={styles.activityDesc}>{item.desc}</Text>
              </View>
              <Text style={styles.activityTime}>{item.time}</Text>
            </View>
          ))}
        </View>

        {/* Logout */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>Log out</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f0f4ff" },
  header: { backgroundColor: "#0d1f4e", paddingTop: 56, paddingBottom: 20, paddingHorizontal: 24, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  headerGreeting: { fontSize: 13, color: "#7a9edc", letterSpacing: 0.3 },
  headerName: { fontSize: 20, fontWeight: "800", color: "#ffffff", marginTop: 2 },
  avatarContainer: { width: 44, height: 44, borderRadius: 22, backgroundColor: "#1a4b9e", alignItems: "center", justifyContent: "center" },
  avatarText: { color: "#ffffff", fontWeight: "800", fontSize: 15 },
  scrollView: { flex: 1 },
  scrollContent: { paddingBottom: 40 },
  logoCard: { backgroundColor: "#0d1f4e", marginHorizontal: 20, marginTop: -1, borderBottomLeftRadius: 20, borderBottomRightRadius: 20, alignItems: "center", paddingBottom: 20, paddingHorizontal: 16 },
  logo: { width: 260, height: 90 },
  logoTagline: { fontSize: 11, color: "#7a9edc", textAlign: "center", letterSpacing: 0.5, fontStyle: "italic" },
  statsRow: { flexDirection: "row", marginHorizontal: 20, marginTop: 20, gap: 12 },
  statCard: { flex: 1, backgroundColor: "#ffffff", borderRadius: 14, padding: 16, alignItems: "center", shadowColor: "#0d1f4e", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 6, elevation: 3 },
  statCardMiddle: { backgroundColor: "#0d1f4e" },
  statValue: { fontSize: 22, fontWeight: "800", color: "#0d1f4e" },
  statLabel: { fontSize: 11, color: "#7a8aaa", marginTop: 2, letterSpacing: 0.5 },
  sectionTitle: { fontSize: 16, fontWeight: "800", color: "#0d1f4e", marginHorizontal: 20, marginTop: 24, marginBottom: 12 },
  actionsGrid: { flexDirection: "row", flexWrap: "wrap", marginHorizontal: 20, gap: 12 },
  actionCard: { width: "47%", backgroundColor: "#ffffff", borderRadius: 14, padding: 18, alignItems: "center", shadowColor: "#0d1f4e", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 6, elevation: 3 },
  actionIcon: { fontSize: 28, marginBottom: 8 },
  actionLabel: { fontSize: 13, fontWeight: "700", color: "#0d1f4e" },
  activityList: { marginHorizontal: 20, backgroundColor: "#ffffff", borderRadius: 16, overflow: "hidden", shadowColor: "#0d1f4e", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 6, elevation: 3 },
  activityItem: { flexDirection: "row", alignItems: "center", padding: 14, borderBottomWidth: 1, borderBottomColor: "#f0f4ff" },
  activityIconBox: { width: 40, height: 40, borderRadius: 10, backgroundColor: "#f0f4ff", alignItems: "center", justifyContent: "center", marginRight: 12 },
  activityIcon: { fontSize: 18 },
  activityInfo: { flex: 1 },
  activityTitle: { fontSize: 13, fontWeight: "700", color: "#0d1f4e" },
  activityDesc: { fontSize: 11, color: "#7a8aaa", marginTop: 2 },
  activityTime: { fontSize: 10, color: "#aab", marginLeft: 8 },
  logoutButton: { marginHorizontal: 20, marginTop: 28, borderRadius: 12, height: 50, alignItems: "center", justifyContent: "center", borderWidth: 2, borderColor: "#e53935" },
  logoutText: { color: "#e53935", fontSize: 15, fontWeight: "700", letterSpacing: 0.5 },
});