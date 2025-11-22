// register.tsx
import React, { useState } from "react";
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
  ScrollView,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { api } from "../utils/api";
import Toast from "react-native-toast-message";

export default function RegisterPage() {
  const router = useRouter();

  const [mode, setMode] = useState<"email" | "mobile">("email");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [focusedInput, setFocusedInput] = useState<
    "fullName" | "email" | "mobile" | "password" | "confirm" | null
  >(null);

  const handleRegister = async () => {
    console.log("Register button clicked!");
    console.log("Form data:", {
      fullName: fullName,
      email: email,
      mobile: mobile,
      mode: mode,
      passwordLength: password?.length,
      confirmPasswordLength: confirmPassword?.length,
    });
    
    // Validation with detailed logging
    if (!fullName || fullName.trim() === "") {
      console.log("Validation failed: Full name is empty");
      if (Platform.OS === "web") {
        window.alert("Error\n\nPlease enter your full name");
      } else {
        Alert.alert("Error", "Please enter your full name");
      }
      return;
    }
    console.log("✓ Full name validation passed");

    if (mode === "email") {
      if (!email || email.trim() === "") {
        console.log("Validation failed: Email is empty");
        if (Platform.OS === "web") {
          window.alert("Error\n\nPlease enter your email");
        } else {
          Alert.alert("Error", "Please enter your email");
        }
        return;
      }
      // Basic email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email.trim())) {
        console.log("Validation failed: Invalid email format");
        if (Platform.OS === "web") {
          window.alert("Error\n\nPlease enter a valid email address");
        } else {
          Alert.alert("Error", "Please enter a valid email address");
        }
        return;
      }
      console.log("✓ Email validation passed");
    } else if (mode === "mobile") {
      if (!mobile || mobile.trim() === "") {
        console.log("Validation failed: Mobile is empty");
        if (Platform.OS === "web") {
          window.alert("Error\n\nPlease enter your mobile number");
        } else {
          Alert.alert("Error", "Please enter your mobile number");
        }
        return;
      }
      console.log("✓ Mobile validation passed");
    }

    if (!password || password.length < 6) {
      console.log("Validation failed: Password too short", password?.length);
      if (Platform.OS === "web") {
        window.alert("Error\n\nPassword must be at least 6 characters");
      } else {
        Alert.alert("Error", "Password must be at least 6 characters");
      }
      return;
    }
    console.log("✓ Password length validation passed");

    if (password !== confirmPassword) {
      console.log("Validation failed: Passwords do not match");
      if (Platform.OS === "web") {
        window.alert("Error\n\nPasswords do not match");
      } else {
        Alert.alert("Error", "Passwords do not match");
      }
      return;
    }
    console.log("✓ Password match validation passed");

    console.log("✅ All validations passed, starting registration...");
    setIsLoading(true);
    
    try {
      const registerData = {
        full_name: fullName.trim(),
        email: mode === "email" ? email.trim() : undefined,
        mobile: mode === "mobile" ? mobile.trim() : undefined,
        password: password,
        confirm_password: confirmPassword,
        mode: mode,
      };
      
      console.log("Sending registration request:", { ...registerData, password: "***" });
      
      const response = await api.register(registerData);
      
      console.log("Registration response:", response);

      if (response && response.status === "success") {
        console.log("Registration successful!");
        
        // Show success toast notification
        Toast.show({
          type: "success",
          text1: "Registration Successful! ✅",
          text2: "Your account has been created successfully. Redirecting to login...",
          position: "top",
          visibilityTime: 2000,
        });
        
        // Also show alert for confirmation (web-compatible)
        if (Platform.OS === "web") {
          window.alert("Registration successful! Your account has been created.\n\nRedirecting to login page...");
          // Navigate after short delay
          setTimeout(() => {
            Toast.hide();
            router.push("/login_page");
          }, 500);
        } else {
          Alert.alert(
            "Success ✅",
            "Registration successful! Your account has been created.\n\nRedirecting to login page...",
            [
              {
                text: "OK",
                onPress: () => {
                  Toast.hide();
                  router.push("/login_page");
                },
              },
            ]
          );
          // Also navigate automatically after 2 seconds if user doesn't click
          setTimeout(() => {
            Toast.hide();
            router.push("/login_page");
          }, 2000);
        }
      } else {
        console.log("Registration failed:", response);
        const errorMessage = response?.message || "Please check your details and try again.";
        
        console.log("Showing error message:", errorMessage);
        
        // Show error toast notification immediately
        Toast.show({
          type: "error",
          text1: "Registration Failed ❌",
          text2: errorMessage,
          position: "top",
          visibilityTime: 5000,
        });
        
        // Show alert (web-compatible)
        if (Platform.OS === "web") {
          window.alert(`Registration Failed ❌\n\n${errorMessage}`);
        } else {
          Alert.alert(
            "Registration Failed ❌",
            errorMessage,
            [{ text: "OK", style: "default" }]
          );
        }
      }
    } catch (error: any) {
      console.error("Registration error:", error);
      console.error("Error type:", typeof error);
      console.error("Error message:", error?.message);
      console.error("Error detail:", error?.detail);
      
      let errorMessage = "Unable to connect to server. Please check your internet connection and try again.";
      
      // Extract error message from various possible formats
      if (error?.message) {
        errorMessage = error.message;
      } else if (error?.detail) {
        if (typeof error.detail === 'string') {
          errorMessage = error.detail;
        } else if (Array.isArray(error.detail) && error.detail.length > 0) {
          errorMessage = error.detail[0]?.msg || error.detail[0] || "Validation error";
        } else if (typeof error.detail === 'object') {
          errorMessage = JSON.stringify(error.detail);
        }
      } else if (typeof error === 'string') {
        errorMessage = error;
      } else if (error?.toString) {
        errorMessage = error.toString();
      }
      
      console.log("Final error message to show:", errorMessage);
      
      // Show error toast notification immediately
      Toast.show({
        type: "error",
        text1: "Registration Failed ❌",
        text2: errorMessage,
        position: "top",
        visibilityTime: 5000,
      });
      
      // Show alert (web-compatible)
      if (Platform.OS === "web") {
        window.alert(`Registration Failed ❌\n\n${errorMessage}`);
      } else {
        Alert.alert(
          "Registration Failed ❌",
          errorMessage,
          [{ text: "OK", style: "default" }]
        );
      }
    } finally {
      setIsLoading(false);
      console.log("Registration process completed");
    }
  };

  const handleLoginRedirect = () => router.push("/login_page");

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: "#050510" }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        {/* LOGO OUTSIDE CARD */}
        <View style={styles.logoContainer}>
          <Image
            source={require("../logo/logo.png")}
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={styles.title}>Create Your Account</Text>
        </View>

        {/* CARD */}
        <View style={styles.card}>
          {/* MODE TOGGLE */}
          <View style={styles.modeRow}>
            {["email", "mobile"].map((m) => (
              <TouchableOpacity key={m} onPress={() => setMode(m as any)}>
                <Text
                  style={[styles.modeText, mode === m && styles.modeTextSelected]}
                >
                  {m === "email" ? "Email" : "Mobile"}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* FULL NAME */}
          <TextInput
            placeholder="Full Name"
            placeholderTextColor="#7d7ca2"
            value={fullName}
            onChangeText={setFullName}
            style={[styles.input, focusedInput === "fullName" && styles.inputFocused]}
            onFocus={() => setFocusedInput("fullName")}
            onBlur={() => setFocusedInput(null)}
          />

          {/* EMAIL / MOBILE */}
          {mode === "email" ? (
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
          ) : (
            <TextInput
              placeholder="Mobile Number"
              placeholderTextColor="#7d7ca2"
              value={mobile}
              onChangeText={setMobile}
              style={[styles.input, focusedInput === "mobile" && styles.inputFocused]}
              onFocus={() => setFocusedInput("mobile")}
              onBlur={() => setFocusedInput(null)}
              keyboardType="phone-pad"
            />
          )}

          {/* PASSWORD */}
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

          {/* CONFIRM PASSWORD */}
          <View style={{ width: "100%" }}>
            <TextInput
              placeholder="Confirm Password"
              placeholderTextColor="#7d7ca2"
              secureTextEntry={!showConfirmPassword}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              style={[styles.input, focusedInput === "confirm" && styles.inputFocused]}
              onFocus={() => setFocusedInput("confirm")}
              onBlur={() => setFocusedInput(null)}
            />
            <TouchableOpacity
              style={styles.showPassword}
              onPress={() => setShowConfirmPassword(!showConfirmPassword)}
            >
              <Text style={styles.showPasswordText}>
                {showConfirmPassword ? "Hide" : "Show"}
              </Text>
            </TouchableOpacity>
          </View>

          {/* REGISTER BUTTON */}
          <TouchableOpacity
            style={[styles.button, isLoading && { opacity: 0.6 }]}
            disabled={isLoading}
            onPress={() => {
              console.log("Register button pressed!");
              handleRegister();
            }}
            activeOpacity={0.8}
          >
            {isLoading ? (
              <ActivityIndicator color="#0b0b14" />
            ) : (
              <Text style={styles.buttonText}>REGISTER</Text>
            )}
          </TouchableOpacity>

          {/* LOGIN LINK */}
          <TouchableOpacity onPress={handleLoginRedirect} style={{ marginTop: 18 }}>
            <Text style={styles.signUpText}>
              Already have an account? <Text style={styles.signUpLink}>Login</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

/* 🌌 NEON CYBERPUNK STYLE */
const neon = "rgba(0, 238, 255, 0.8)";

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#050510",
    justifyContent: "flex-start",
    alignItems: "center",
    paddingHorizontal: 22,
    paddingVertical: 40,
  },
  logoContainer: {
    alignItems: "center",
    marginBottom: 22,
  },
  logo: {
    width: 150,
    height: 150,
    marginBottom: 12,
  },
  title: {
    color: neon,
    fontSize: 22,
    fontWeight: "700",
    textShadowColor: neon,
    textShadowRadius: 12,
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
  modeRow: { flexDirection: "row", gap: 36, marginBottom: 22 },
  modeText: { color: "#6b6a8f", fontSize: 15 },
  modeTextSelected: {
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
  button: {
    width: "80%",
    paddingVertical: 13,
    borderRadius: 8,
    backgroundColor: neon,
    shadowColor: neon,
    shadowOpacity: 1,
    shadowRadius: 14,
    elevation: 14,
    alignItems: "center",
  },
  buttonText: {
    textAlign: "center",
    color: "#050510",
    fontWeight: "700",
    fontSize: 17,
  },
  signUpText: { color: "#6b6a8f", fontSize: 12 },
  signUpLink: { color: neon, fontWeight: "700" },
});