// reset_password.tsx
import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Animated,
  Image,
  Platform,
  KeyboardAvoidingView,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { api } from "../utils/api";
import Toast from "react-native-toast-message";

/* Neon Accent Color */
const neon = "rgba(0, 238, 255, 0.8)";

/* Expo Router Settings - remove white strip on top */
export const options = {
  headerShown: false,
};

export default function ResetPasswordPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [focusedInput, setFocusedInput] = useState<"email" | "new" | "confirm" | null>(null);

  const pulseAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isLoading) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1, duration: 500, useNativeDriver: false }),
          Animated.timing(pulseAnim, { toValue: 0, duration: 500, useNativeDriver: false }),
        ])
      ).start();
    } else {
      pulseAnim.stopAnimation();
      pulseAnim.setValue(0);
    }
  }, [isLoading]);

  const handleReset = async () => {
    console.log("Reset password button clicked!");
    console.log("Form data:", { email, newPasswordLength: newPassword?.length, confirmPasswordLength: confirmPassword?.length });
    
    // Validation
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

    if (!newPassword || newPassword.length < 6) {
      console.log("Validation failed: Password too short", newPassword?.length);
      if (Platform.OS === "web") {
        window.alert("Error\n\nPassword must be at least 6 characters");
      } else {
        Alert.alert("Error", "Password must be at least 6 characters");
      }
      return;
    }

    if (newPassword !== confirmPassword) {
      console.log("Validation failed: Passwords do not match");
      if (Platform.OS === "web") {
        window.alert("Error\n\nPasswords do not match");
      } else {
        Alert.alert("Error", "Passwords do not match");
      }
      return;
    }

    console.log("✅ All validations passed, starting password reset...");
    setIsLoading(true);
    
    try {
      console.log("Sending reset password request...");
      const response = await api.resetPassword(email.trim(), newPassword, confirmPassword);
      console.log("Reset password response:", response);

      if (response && response.status === "success") {
        console.log("Password reset successful!");
        
        // Show success toast notification
        Toast.show({
          type: "success",
          text1: "Password Reset Successful! ✅",
          text2: "Your password has been reset. Redirecting to login...",
          position: "top",
          visibilityTime: 2000,
        });
        
        // Show alert (web-compatible)
        if (Platform.OS === "web") {
          window.alert("Password reset successful! Your password has been changed.\n\nRedirecting to login page...");
          // Navigate after short delay
          setTimeout(() => {
            Toast.hide();
            router.push("/login_page");
          }, 500);
        } else {
          Alert.alert(
            "Success ✅",
            "Password reset successful! Your password has been changed.\n\nRedirecting to login page...",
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
        console.log("Password reset failed:", response);
        const errorMessage = response?.message || "Please check your details and try again.";
        
        console.log("Showing error message:", errorMessage);
        
        // Show error toast notification
        Toast.show({
          type: "error",
          text1: "Password Reset Failed ❌",
          text2: errorMessage,
          position: "top",
          visibilityTime: 4000,
        });
        
        // Show alert (web-compatible)
        if (Platform.OS === "web") {
          window.alert(`Password Reset Failed ❌\n\n${errorMessage}`);
        } else {
          Alert.alert("Reset Failed ❌", errorMessage);
        }
      }
    } catch (error: any) {
      console.error("Reset password error:", error);
      console.error("Error type:", typeof error);
      console.error("Error message:", error?.message);
      console.error("Error detail:", error?.detail);
      
      // Extract error message
      let errorMessage = "Unable to connect to server. Please check your internet connection and try again.";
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
      
      // Show error toast notification
      Toast.show({
        type: "error",
        text1: "Password Reset Failed ❌",
        text2: errorMessage,
        position: "top",
        visibilityTime: 4000,
      });
      
      // Show alert (web-compatible)
      if (Platform.OS === "web") {
        window.alert(`Password Reset Failed ❌\n\n${errorMessage}`);
      } else {
        Alert.alert(
          "Reset Failed ❌",
          errorMessage
        );
      }
    } finally {
      setIsLoading(false);
      console.log("Password reset process completed");
    }
  };

  const glowColor = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["rgba(0,238,255,0.6)", "rgba(0,238,255,1)"],
  });

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: "#050510" }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        {/* Logo & Title Outside Card */}
        <View style={styles.logoContainer}>
          <Image
            source={require("../logo/logo.png")}
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={styles.title}>Reset Password</Text>
        </View>

        <View style={styles.card}>
          {/* EMAIL */}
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

          {/* NEW PASSWORD */}
          <View style={{ width: "100%" }}>
            <TextInput
              placeholder="New Password"
              placeholderTextColor="#7d7ca2"
              secureTextEntry={!showNewPassword}
              value={newPassword}
              onChangeText={setNewPassword}
              style={[styles.input, focusedInput === "new" && styles.inputFocused]}
              onFocus={() => setFocusedInput("new")}
              onBlur={() => setFocusedInput(null)}
            />
            <TouchableOpacity
              style={styles.showPassword}
              onPress={() => setShowNewPassword(!showNewPassword)}
            >
              <Text style={styles.showPasswordText}>
                {showNewPassword ? "Hide" : "Show"}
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

          {/* RESET BUTTON */}
          <TouchableOpacity
            style={[styles.button, isLoading && { opacity: 0.9 }]}
            disabled={isLoading}
            onPress={handleReset}
          >
            {isLoading ? (
              <Animated.Text
                style={[styles.buttonText, { textShadowColor: glowColor, textShadowRadius: 18 }]}
              >
                Resetting...
              </Animated.Text>
            ) : (
              <Text style={styles.buttonText}>RESET PASSWORD</Text>
            )}
          </TouchableOpacity>

          {/* LOGIN LINK */}
          <TouchableOpacity onPress={() => router.push("/login_page")} style={{ marginTop: 18 }}>
            <Text style={styles.signUpText}>
              Remember your password? <Text style={styles.signUpLink}>Login</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 22,
    paddingVertical: 40,
  },

  logoContainer: {
    alignItems: "center",
    marginBottom: 20,
  },

  logo: {
    width: 120,
    height: 120,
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
    paddingVertical: 30,
    paddingHorizontal: 26,
    borderColor: neon,
    borderWidth: 1.6,
    shadowColor: neon,
    shadowOpacity: 0.75,
    shadowRadius: 18,
    elevation: 18,
    alignItems: "center",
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
    width: "100%",
    paddingVertical: 14,
    borderRadius: 8,
    backgroundColor: neon,
    shadowColor: neon,
    shadowOpacity: 1,
    shadowRadius: 14,
    elevation: 14,
    alignItems: "center",
    marginBottom: 22,
  },

  buttonText: {
    color: "#050510",
    fontWeight: "700",
    fontSize: 16,
    textAlign: "center",
  },

  signUpText: { color: "#6b6a8f", fontSize: 12 },
  signUpLink: { color: neon, fontWeight: "700" },
});
