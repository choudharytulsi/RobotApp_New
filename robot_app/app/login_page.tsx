// FULL FILE STARTS HERE

import React, { useState, useEffect } from "react";
import * as AuthSession from "expo-auth-session";

import { auth0Config } from "../auth/auth0";

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Image,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { api } from "../utils/api";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Toast from "react-native-toast-message";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [role, setRole] = useState<"Developer" | "Business">("Developer");
  const [isLoading, setIsLoading] = useState(false);
  const [isSocialLoading, setIsSocialLoading] = useState<string | null>(null);
  const [focusedInput, setFocusedInput] = useState<"email" | "password" | null>(null);

  console.log(">>> auth0Config (imported) =", auth0Config);

  // Universal Redirect (Mobile + Web)
  const redirectUri =
    Platform.OS === "web"
      ? "http://localhost:8081/callback"
      : AuthSession.makeRedirectUri({
          scheme: "robotapp",
          path: "redirect",
        });

  const discovery = {
    authorizationEndpoint: `https://${auth0Config.domain}/authorize`,
    tokenEndpoint: `https://${auth0Config.domain}/oauth/token`,
  };

  const [request, result, promptAsync] = AuthSession.useAuthRequest(
    {
      clientId: auth0Config.clientId,
      redirectUri,
      scopes: ["openid", "profile", "email"],
      responseType: "token",
    },
    discovery
  );

  // -------------------------------------------------------------------------------------
  // 🔥 FIX: WEB + MOBILE TOKEN CAPTURE → SOCIAL LOGIN → DASHBOARD REDIRECT
  // -------------------------------------------------------------------------------------
  useEffect(() => {
    if (!result || result.type !== "success" || !isSocialLoading) return;

    let token = null;

    // Mobile token
    if (result.params?.access_token) {
      token = result.params.access_token;
    }

    // Web token from URL hash
    if (!token && typeof window !== "undefined") {
      const hash = window.location.hash.replace("#", "");
      const params = new URLSearchParams(hash);
      token = params.get("access_token");
    }

    if (!token) {
      console.log("❌ No token found after OAuth");
      return;
    }

    console.log(">> FINAL TOKEN =", token);

    (async () => {
      const userInfo = await fetch(`https://${auth0Config.domain}/userinfo`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const profile = await userInfo.json();
      console.log("User Info =", profile);

      await performSocialLogin(
        isSocialLoading,
        profile.email,
        profile.name || profile.nickname || "Unknown"
      );
    })();
  }, [result]);

  // -------------------------------------------------------------------------------------
  // Trigger OAuth
  // -------------------------------------------------------------------------------------
  const handleSocialLogin = async (provider: "google" | "microsoft") => {
    console.log("Starting social login:", provider);

    setIsSocialLoading(provider);

    const connection = provider === "google" ? "google-oauth2" : "windowslive";

    if (request?.params) {
      request.params.connection = connection;
    }

    console.log(redirectUri)

    await promptAsync({ redirectUri });
  };

  // -------------------------------------------------------------------------------------
  // Call Backend Social Login
  // -------------------------------------------------------------------------------------
  const performSocialLogin = async (
    provider: "google" | "microsoft",
    email: string,
    fullName: string
  ) => {
    try {
      const response = await api.socialLogin({
        provider,
        email,
        full_name: fullName,
        role,
        remember_me: rememberMe,
      });

      if (response?.status === "success") {
        await AsyncStorage.setItem("user_id", response.data.user_id.toString());
        await AsyncStorage.setItem("user_data", JSON.stringify(response.data));
        await AsyncStorage.setItem("is_logged_in", "true");

        Toast.show({
          type: "success",
          text1: `${provider.toUpperCase()} Login Successful`,
        });

        router.push("/dashboard");
      } else {
        Toast.show({
          type: "error",
          text1: "Login Failed",
          text2: response?.message || "Try again",
        });
      }
    } catch (error) {
      console.log("Social login failed:", error);
      Toast.show({
        type: "error",
        text1: "Login Error",
      });
    } finally {
      setIsSocialLoading(null);
    }
  };

  // -------------------------------------------------------------------------------------
  // EMAIL / PASSWORD LOGIN
  // -------------------------------------------------------------------------------------
  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Enter email & password");
      return;
    }

    setIsLoading(true);

    try {
      const response = await api.login(email, password, role, rememberMe);

      if (response.status === "success") {
        await AsyncStorage.setItem("user_id", response.data.user_id.toString());
        await AsyncStorage.setItem("user_data", JSON.stringify(response.data));
        await AsyncStorage.setItem("is_logged_in", "true");

        Toast.show({
          type: "success",
          text1: "Login Successful!",
        });

        router.push("/dashboard");
      } else {
        Toast.show({
          type: "error",
          text1: "Login Failed",
          text2: response.message,
        });
      }
    } catch (error: any) {
      Toast.show({
        type: "error",
        text1: "Login Error",
        text2: error.message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  // ✔️ Missing functions added back
  const handleForgotPassword = () => router.push("/forgot_password");
  const handleSignUp = () => router.push("/createaccount");

  // -------------------------------------------------------------------------------------
  // UI (UNCHANGED)
  // -------------------------------------------------------------------------------------

  return (
    <>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={styles.card}>
          <Image
            source={require("../logo/logo.png")}
            style={styles.logo}
            resizeMode="contain"
          />

          <View style={styles.roleRow}>
            {["Developer", "Business"].map((r) => (
              <TouchableOpacity key={r} onPress={() => setRole(r as any)}>
                <Text style={[styles.roleText, role === r && styles.roleTextSelected]}>
                  {r}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TextInput
            placeholder="Email"
            placeholderTextColor="#7d7ca2"
            value={email}
            onChangeText={setEmail}
            style={[styles.input, focusedInput === "email" && styles.inputFocused]}
            onFocus={() => setFocusedInput("email")}
            onBlur={() => setFocusedInput(null)}
            keyboardType="email-address"
          />

          <View style={{ width: "100%" }}>
            <TextInput
              placeholder="Password"
              placeholderTextColor="#7d7ca2"
              secureTextEntry={!showPassword}
              value={password}
              onChangeText={setPassword}
              style={[styles.input, focusedInput === "password" && styles.inputFocused]}
              onFocus={() => setFocusedInput("password")}
              onBlur={() => setFocusedInput(null)}
            />

            <TouchableOpacity
              style={styles.showPassword}
              onPress={() => setShowPassword(!showPassword)}
            >
              <Text style={styles.showPasswordText}>
                {showPassword ? "Hide" : "Show"}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.rememberRow}>
            <TouchableOpacity
              style={styles.checkboxWrap}
              onPress={() => setRememberMe(!rememberMe)}
            >
              <View style={[styles.checkbox, rememberMe && styles.checkboxChecked]}>
                {rememberMe && <Text style={styles.checkmark}>✓</Text>}
              </View>
              <Text style={styles.rememberText}>Remember Me</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={handleForgotPassword}>
              <Text style={styles.forgotText}>Forgot password?</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[styles.button, isLoading && { opacity: 0.6 }]}
            disabled={isLoading}
            onPress={handleLogin}
          >
            {isLoading ? (
              <ActivityIndicator color="#0b0b14" />
            ) : (
              <Text style={styles.buttonText}>LOGIN</Text>
            )}
          </TouchableOpacity>

          <View style={styles.dividerRow}>
            <View style={styles.divider} />
            <Text style={styles.dividerText}>or</Text>
            <View style={styles.divider} />
          </View>

          <View style={styles.socialWrap}>
            <TouchableOpacity
              style={[
                styles.socialBtn,
                { backgroundColor: "#db4437" },
                isSocialLoading === "google" && { opacity: 0.6 },
              ]}
              disabled={isSocialLoading !== null}
              onPress={() => handleSocialLogin("google")}
            >
              {isSocialLoading === "google" ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.socialText}>Login with Google</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.socialBtn,
                { backgroundColor: "#0078d4" },
                isSocialLoading === "microsoft" && { opacity: 0.6 },
              ]}
              disabled={isSocialLoading !== null}
              onPress={() => handleSocialLogin("microsoft")}
            >
              {isSocialLoading === "microsoft" ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.socialText}>Login with Microsoft</Text>
              )}
            </TouchableOpacity>
          </View>

          <TouchableOpacity onPress={handleSignUp} style={{ marginTop: 18 }}>
            <Text style={styles.signUpText}>
              Don't have an account? <Text style={styles.signUpLink}>Sign Up</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </>
  );
}

/* STYLES REMAIN EXACTLY SAME (UNCHANGED) */
const neon = "rgba(0, 238, 255, 0.8)";

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#050510",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 22,
  },
  card: {
    width: "90%",
    maxWidth: 380,
    backgroundColor: "#0d0d1b",
    borderRadius: 14,
    paddingVertical: 32,
    paddingHorizontal: 26,
    borderColor: neon,
    borderWidth: 1.6,
    shadowColor: neon,
    shadowOpacity: 0.8,
    shadowRadius: 18,
    elevation: 18,
    alignItems: "center",
  },
  logo: { width: 150, height: 150, marginBottom: 8 },
  roleRow: { flexDirection: "row", gap: 36, marginBottom: 22 },
  roleText: { color: "#6b6a8f", fontSize: 15 },
  roleTextSelected: {
    color: neon,
    fontWeight: "600",
    textShadowColor: neon,
    textShadowRadius: 10,
  },
  input: {
    width: "100%",
    borderWidth: 1.4,
    borderColor: neon,
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    backgroundColor: "rgba(0, 238, 255, 0.09)",
    color: "#fff",
  },
  inputFocused: {
    borderColor: "#00eaff",
    shadowColor: neon,
    shadowOpacity: 1,
    shadowRadius: 8,
  },
  showPassword: { position: "absolute", right: 12, top: 14 },
  showPasswordText: { color: neon, fontWeight: "600", fontSize: 12 },
  rememberRow: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 18,
  },
  checkboxWrap: { flexDirection: "row", alignItems: "center" },
  checkbox: {
    width: 18,
    height: 18,
    borderWidth: 1.3,
    borderColor: neon,
    borderRadius: 4,
    marginRight: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxChecked: { backgroundColor: neon },
  checkmark: { color: "#0b0b14", fontWeight: "700" },
  rememberText: { color: "#6b6a8f", fontSize: 12 },
  forgotText: { color: neon, fontSize: 12 },
  button: {
    width: "80%",
    paddingVertical: 13,
    borderRadius: 8,
    backgroundColor: neon,
    shadowColor: neon,
    shadowOpacity: 1,
    shadowRadius: 14,
    elevation: 14,
  },
  buttonText: {
    textAlign: "center",
    color: "#050510",
    fontWeight: "700",
    fontSize: 17,
  },
  dividerRow: { flexDirection: "row", alignItems: "center", marginVertical: 18 },
  divider: { flex: 1, height: 1, backgroundColor: "#4b4a6b" },
  dividerText: { marginHorizontal: 8, color: "#6b6a8f", fontSize: 12 },
  socialWrap: { width: "100%", gap: 12, marginTop: 8 },
  socialBtn: { paddingVertical: 12, borderRadius: 8, alignItems: "center" },
  socialText: { color: "#fff", fontWeight: "700" },
  signUpText: { color: "#6b6a8f", fontSize: 12 },
  signUpLink: { color: neon, fontWeight: "700" },
});

// END FILE
