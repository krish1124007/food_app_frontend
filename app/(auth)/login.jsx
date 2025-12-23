import React, { useState, useContext } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, Dimensions, TextInput as RNTextInput } from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { FadeInDown, FadeInUp, useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { AuthContext } from "../../context/AuthContext";
import { ThemeContext } from "../../context/ThemeContext";

const { width } = Dimensions.get("window");

// Custom Animated Button Component
const AnimatedButton = ({ onPress, style, children, disabled }) => {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.96);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1);
  };

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={onPress}
      disabled={disabled}
    >
      <Animated.View style={[style, animatedStyle]}>
        {children}
      </Animated.View>
    </TouchableOpacity>
  );
};

// Custom Input Component
const ModernInput = ({ icon, placeholder, value, onChangeText, secure, keyboardType, colors }) => (
  <View style={[styles.inputContainer, { backgroundColor: colors.inputBg, borderColor: colors.border }]}>
    <Ionicons name={icon} size={20} color={colors.subText} style={styles.inputIcon} />
    <View style={[styles.inputDivider, { backgroundColor: colors.border }]} />
    <RNTextInput
      style={[styles.input, { color: colors.text }]}
      placeholder={placeholder}
      placeholderTextColor={colors.subText}
      value={value}
      onChangeText={onChangeText}
      secureTextEntry={secure}
      keyboardType={keyboardType}
    />
  </View>
);

export default function Login() {
  const { signIn, isLoading } = useContext(AuthContext);
  const { theme, colors } = useContext(ThemeContext);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async () => {
    if (!email || !password) {
      return;
    }
    const result = await signIn(email, password);
    if (!result.success) {
      // Error handling
      console.log("Login failed in UI:", result.message);
    } else {
      router.replace('/(tabs)/home');
    }
  };

  const gradientColors = theme === 'dark'
    ? ["#09090b", "#18181b", "#27272a"] // Darker, solid zinc tones
    : ["#ffffff", "#f4f4f5", "#e4e4e7"]; // Clean white/grey

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={gradientColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.background}
      />

      <View style={styles.content}>
        {/* Animated Logo Section */}
        <Animated.View entering={FadeInDown.delay(200).duration(500)} style={styles.header}>
          <View style={[styles.logoContainer, { backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }]}>
            <Image
              source={{ uri: "https://cdn-icons-png.flaticon.com/512/2647/2647625.png" }}
              style={styles.logo}
              contentFit="contain"
            />
          </View>
          <Text style={[styles.title, { color: colors.text }]}>Mind & Body</Text>
          <Text style={[styles.subtitle, { color: colors.subText }]}>Harmonize your daily wellness journey.</Text>
        </Animated.View>

        {/* Login Form Section */}
        <Animated.View entering={FadeInUp.delay(400).duration(600)} style={[styles.formCard, { backgroundColor: theme === 'dark' ? colors.card : '#ffffff', borderColor: colors.border }]}>
          <ModernInput
            icon="mail-outline"
            placeholder="Email Address"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            colors={colors}
          />
          <View style={{ height: 16 }} />
          <ModernInput
            icon="lock-closed-outline"
            placeholder="Password"
            secure
            value={password}
            onChangeText={setPassword}
            colors={colors}
          />

          <View style={styles.forgotContainer}>
            <TouchableOpacity>
              <Text style={styles.forgotText}>Forgot Password?</Text>
            </TouchableOpacity>
          </View>

          <AnimatedButton style={[styles.loginButton, { backgroundColor: colors.text }]} onPress={handleLogin} disabled={isLoading}>
            {isLoading ? (
              <ActivityIndicator color={theme === 'dark' ? '#000' : '#fff'} />
            ) : (
              <Text style={[styles.loginButtonText, { color: theme === 'dark' ? '#000' : '#fff' }]}>Sign In</Text>
            )}
          </AnimatedButton>

          <View style={styles.orContainer}>
            <View style={[styles.line, { backgroundColor: colors.border }]} />
            <Text style={[styles.orText, { color: colors.subText }]}>Or continue with</Text>
            <View style={[styles.line, { backgroundColor: colors.border }]} />
          </View>

          <View style={styles.socialRow}>
            <SocialIcon name="logo-google" color="#DB4437" theme={theme} colors={colors} />
            <SocialIcon name="logo-apple" color={theme === 'dark' ? '#fff' : '#000'} theme={theme} colors={colors} />
            <SocialIcon name="logo-facebook" color="#4267B2" theme={theme} colors={colors} />
          </View>
        </Animated.View>

        {/* Footer */}
        <Animated.View entering={FadeInDown.delay(600).duration(500)} style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.subText }]}>New to Mind & Body? </Text>
          <TouchableOpacity onPress={() => router.push("/(auth)/register")}>
            <Text style={styles.footerLink}>Create Account</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </View>
  );
}

const SocialIcon = ({ name, color, theme, colors }) => (
  <TouchableOpacity style={[styles.socialBtn, { backgroundColor: colors.card, borderColor: colors.border }]}>
    <Ionicons name={name} size={24} color={color} />
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  background: {
    ...StyleSheet.absoluteFillObject,
  },
  content: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
  },
  header: {
    alignItems: "center",
    marginBottom: 40,
  },
  logoContainer: {
    width: 90,
    height: 90,
    borderRadius: 16, // Sharper corners
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(128,128,128,0.1)',
  },
  logo: {
    width: 50,
    height: 50,
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    marginTop: 6,
    textAlign: "center",
    lineHeight: 20,
    fontWeight: '500',
  },
  formCard: {
    borderRadius: 16, // Sharper
    padding: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
    borderWidth: 1,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 8, // Sharper
    paddingHorizontal: 16,
    height: 52,
    borderWidth: 1,
  },
  inputIcon: {
    marginRight: 12,
  },
  inputDivider: {
    width: 1,
    height: 20,
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 15,
    fontWeight: "600",
  },
  forgotContainer: {
    alignItems: "flex-end",
    marginTop: 12,
    marginBottom: 24,
  },
  forgotText: {
    color: "#6366f1", // Indigo 500
    fontSize: 13,
    fontWeight: "600",
  },
  loginButton: {
    height: 52,
    borderRadius: 8, // Sharper
    justifyContent: "center",
    alignItems: "center",
  },
  loginButtonText: {
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  orContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 24,
  },
  line: {
    flex: 1,
    height: 1,
  },
  orText: {
    marginHorizontal: 16,
    fontSize: 13,
    fontWeight: "600",
  },
  socialRow: {
    flexDirection: "row",
    justifyContent: "space-evenly",
    marginBottom: 8,
  },
  socialBtn: {
    width: 48,
    height: 48,
    borderRadius: 8, // Sharper
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 32,
  },
  footerText: {
    fontSize: 14,
    fontWeight: '500',
  },
  footerLink: {
    color: "#6366f1",
    fontWeight: "700",
    fontSize: 14,
  },
});
