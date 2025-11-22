import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Image } from "react-native";
import { useRouter } from "expo-router";

/* Neon Accent Color */
const neon = "rgba(0, 238, 255, 0.8)";

export default function ModeScreen() {
  const router = useRouter();

  const handleBack = () => router.push("/dashboard");
  const handleManual = () => router.push("/manual_mode");
  const handleAutomatic = () => alert("Automatic Mode Coming Soon 🚀");

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* LOGO CENTERED */}
      <View style={styles.logoContainer}>
        <Image
          source={require("../logo/logo.png")} // Replace with your logo path
          style={styles.logo}
          resizeMode="contain"
        />
      </View>

      <View style={styles.card}>
        {/* Back Button */}
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>

        <Text style={styles.title}>SELECT ROBOT MODE</Text>
        <Text style={styles.subtitle}>Choose how you want to control the robot</Text>

        <TouchableOpacity style={styles.button} onPress={handleManual}>
          <Text style={styles.buttonText}>Manual Mode</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.button, styles.autoButton]} onPress={handleAutomatic}>
          <Text style={styles.buttonText}>Automatic Mode</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#050510",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 22,
  },

  /* LOGO */
  logoContainer: {
    marginBottom: 24,
    alignItems: "center",
  },
  logo: {
    width: 140,
    height: 140,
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

  backButton: {
    alignSelf: "flex-start",
    marginBottom: 22,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 6,
    borderWidth: 1.4,
    borderColor: neon,
  },
  backText: {
    color: neon,
    fontSize: 13,
    fontWeight: "600",
    textShadowColor: neon,
    textShadowRadius: 8,
  },

  title: {
    fontSize: 22,
    fontWeight: "700",
    color: neon,
    textAlign: "center",
    marginBottom: 6,
    textShadowColor: neon,
    textShadowRadius: 14,
  },

  subtitle: {
    color: "#7d7ca2",
    textAlign: "center",
    marginBottom: 32,
    fontSize: 13,
  },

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

  autoButton: {
    backgroundColor: "rgba(0, 238, 255, 0.18)",
    borderColor: neon,
    borderWidth: 1.2,
    shadowOpacity: 0.5,
  },

  buttonText: {
    color: "#050510",
    fontWeight: "700",
    fontSize: 16,
  },
});