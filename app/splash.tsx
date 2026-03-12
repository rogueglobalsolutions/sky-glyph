import { router } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useEffect, useRef } from "react";
import {
    Animated,
    Dimensions,
    Image,
    StatusBar,
    StyleSheet,
    Text,
    View,
} from "react-native";

SplashScreen.preventAutoHideAsync();

const { width, height } = Dimensions.get("window");

export default function AnimatedSplashScreen() {
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(0.7)).current;
  const taglineOpacity = useRef(new Animated.Value(0)).current;
  const taglineY = useRef(new Animated.Value(20)).current;
  const lineWidth = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    SplashScreen.hideAsync();

    // Sequence of animations
    Animated.sequence([
      // Logo fade in + scale up
      Animated.parallel([
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.spring(logoScale, {
          toValue: 1,
          friction: 5,
          tension: 60,
          useNativeDriver: true,
        }),
      ]),
      // Line expand
      Animated.timing(lineWidth, {
        toValue: 200,
        duration: 500,
        useNativeDriver: false,
      }),
      // Tagline fade in + slide up
      Animated.parallel([
        Animated.timing(taglineOpacity, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(taglineY, {
          toValue: 0,
          duration: 600,
          useNativeDriver: true,
        }),
      ]),
    ]).start();

    // Navigate to signup after animation
    const timer = setTimeout(() => {
      router.replace("/auth/signup");
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0d1f4e" />

      {/* Background circles */}
      <View style={styles.circleTopRight} />
      <View style={styles.circleBottomLeft} />

      {/* Logo */}
      <Animated.View
        style={[
          styles.logoContainer,
          {
            opacity: logoOpacity,
            transform: [{ scale: logoScale }],
          },
        ]}
      >
        <Image
          source={require("@/constants/logo.png")}
          style={styles.logo}
          resizeMode="contain"
        />
      </Animated.View>

      {/* Divider line */}
      <Animated.View style={[styles.line, { width: lineWidth }]} />

      {/* Tagline */}
      <Animated.View
        style={{
          opacity: taglineOpacity,
          transform: [{ translateY: taglineY }],
        }}
      >
        <Text style={styles.tagline}>Where data takes flight,</Text>
        <Text style={styles.tagline}>insight learns to soar.</Text>
      </Animated.View>

      {/* Bottom version */}
      <Text style={styles.version}>v1.0.0</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0d1f4e",
    alignItems: "center",
    justifyContent: "center",
  },

  // Background decorations
  circleTopRight: {
    position: "absolute",
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: "rgba(26, 75, 158, 0.3)",
    top: -80,
    right: -80,
  },
  circleBottomLeft: {
    position: "absolute",
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: "rgba(26, 75, 158, 0.2)",
    bottom: -60,
    left: -60,
  },

  // Logo
  logoContainer: {
    alignItems: "center",
    marginBottom: 16,
  },
  logo: {
    width: 300,
    height: 120,
  },

  // Line
  line: {
    height: 2,
    backgroundColor: "rgba(255,255,255,0.2)",
    marginBottom: 16,
  },

  // Tagline
  tagline: {
    fontSize: 13,
    color: "rgba(255,255,255,0.6)",
    textAlign: "center",
    letterSpacing: 1,
    lineHeight: 22,
    fontStyle: "italic",
  },

  // Version
  version: {
    position: "absolute",
    bottom: 40,
    fontSize: 11,
    color: "rgba(255,255,255,0.3)",
    letterSpacing: 1,
  },
});