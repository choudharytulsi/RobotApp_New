import React, { useState, useLayoutEffect, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Pressable,
  Image,
  Animated,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import { useNavigation } from "@react-navigation/native";
import { api } from "../utils/api";
import AsyncStorage from "@react-native-async-storage/async-storage";

const neon = "rgba(0, 238, 255, 0.8)";

export default function Dashboard() {
  const router = useRouter();
  const navigation = useNavigation();

  const [showAbout, setShowAbout] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const [userId, setUserId] = useState<number | null>(null);
  const [currentLocation, setCurrentLocation] = useState("Counter 1");
  const [robotMode, setRobotMode] = useState("Manual Mode");
  const [tasks, setTasks] = useState<string[]>([]);

  // Status bar states
  const [connected, setConnected] = useState(true);
  const [wifiStrength, setWifiStrength] = useState(4); // 0-5 bars
  const [battery, setBattery] = useState(78); // percentage

  // Animated battery fill
  const batteryAnim = useState(new Animated.Value(battery))[0];

  useEffect(() => {
    Animated.timing(batteryAnim, {
      toValue: battery,
      duration: 500,
      useNativeDriver: false,
    }).start();
  }, [battery]);

  // WiFi bar animations
  const wifiAnims = Array.from({ length: 5 }, (_, i) =>
    useState(new Animated.Value(i < wifiStrength ? 1 : 0.2))[0]
  );

  useEffect(() => {
    wifiAnims.forEach((anim, i) => {
      Animated.timing(anim, {
        toValue: i < wifiStrength ? 1 : 0.2,
        duration: 300,
        useNativeDriver: false,
      }).start();
    });
  }, [wifiStrength]);

  useLayoutEffect(() => {
    navigation.setOptions({ headerShown: false });
  }, []);

  // Fetch dashboard data on component mount
  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const storedUserId = await AsyncStorage.getItem("user_id");
      if (storedUserId) {
        const uid = parseInt(storedUserId);
        setUserId(uid);
        
        const response = await api.getDashboard(uid);
        if (response.status === "success" && response.data) {
          // Update robot status
          if (response.data.robot_status) {
            setCurrentLocation(response.data.robot_status.current_location || "Counter 1");
            setRobotMode(response.data.robot_status.robot_mode || "Manual Mode");
            setBattery(response.data.robot_status.battery_level || 78);
            setWifiStrength(response.data.robot_status.wifi_strength || 4);
            setConnected(response.data.robot_status.is_connected || true);
          }
          
          // Update tasks
          if (response.data.tasks && Array.isArray(response.data.tasks)) {
            setTasks(response.data.tasks.map((task: any) => task.counter_name || task.task_name));
          }
        }
      }
    } catch (error) {
      console.error("Error loading dashboard data:", error);
    }
  };

  const handleBack = () => router.push("/login_page");
  const handleSelectMode = () => router.push("/mode");
  const handleConfigure = () => alert("Configure Clicked");

  const toggleConnected = () => setConnected((prev) => !prev);
  const cycleWifi = () => setWifiStrength((prev) => (prev + 1) % 6);
  const drainBattery = () =>
    setBattery((prev) => (prev > 0 ? prev - 5 : 100));

  // Battery color dynamically changes
  const batteryColor =
    battery > 60 ? "#00ff00" : battery > 30 ? "#ffff00" : "#ff0000";
  const batteryTextColor = battery > 30 ? "#050510" : "#ffffff";

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Header */}
      <View style={styles.headerContainer}>
        <Image
          source={require("../logo/logo.png")}
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={styles.headerText}>Dashboard</Text>
      </View>

      {/* Main Card */}
      <View style={styles.card}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>

        {/* --- Top Right Status --- */}
        <View style={styles.statusBar}>
          {/* Connected */}
          <Pressable onPress={toggleConnected} style={styles.statusItem}>
            <View
              style={[
                styles.connectedDot,
                { backgroundColor: connected ? "#00ff00" : "#ff0000" },
              ]}
            />
          </Pressable>

          {/* WiFi */}
          <Pressable onPress={cycleWifi} style={styles.statusItem}>
            <View style={styles.wifiBars}>
              {wifiAnims.map((anim, i) => (
                <Animated.View
                  key={i}
                  style={[
                    styles.wifiBar,
                    {
                      height: 4 + i * 3,
                      opacity: anim,
                    },
                  ]}
                />
              ))}
            </View>
          </Pressable>

          {/* Battery */}
          <Pressable onPress={drainBattery} style={styles.statusItem}>
            <View style={styles.batteryContainer}>
              <Animated.View
                style={[
                  styles.batteryFill,
                  {
                    width: batteryAnim.interpolate({
                      inputRange: [0, 100],
                      outputRange: ["0%", "100%"],
                    }),
                    backgroundColor: batteryColor,
                  },
                ]}
              />
              <View style={styles.batteryTip} />
              <Text
                style={[styles.batteryTextInside, { color: batteryTextColor }]}
              >
                {battery}%
              </Text>
            </View>
          </Pressable>
        </View>

        {/* --- Main Content --- */}
        <View style={styles.mainContent}>
          <View style={styles.leftPanel}>
            <Text style={styles.infoTitle}>Current Location</Text>
            <View style={styles.infoBox}>
              <Text style={styles.infoText}>{currentLocation}</Text>
            </View>

            <Text style={styles.infoTitle}>Robot Mode</Text>
            <View style={styles.infoBox}>
              <Text style={styles.infoText}>{robotMode}</Text>
            </View>

            <TouchableOpacity
              style={styles.button}
              onPress={handleSelectMode}
            >
              <Text style={styles.buttonText}>Select Mode</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, styles.configureButton]}
              onPress={handleConfigure}
            >
              <Text style={styles.buttonText}>Configure</Text>
            </TouchableOpacity>

            {/* i Circle */}
            <View style={{ marginTop: 16 }}>
              <Pressable
                style={styles.iCircle}
                onPress={() =>
                  Platform.OS !== "web" && setShowInfo(!showInfo)
                }
                {...(Platform.OS === "web"
                  ? {
                      onMouseEnter: () => setShowInfo(true),
                      onMouseLeave: () => setShowInfo(false),
                    }
                  : {})}
              >
                <Text style={styles.circleText}>i</Text>
              </Pressable>

              {showInfo && (
                <View style={styles.tooltipAboveLeft}>
                  <Text style={styles.tooltipText}>Robot Details:</Text>
                  <Text style={styles.tooltipText}>Battery: {battery}%</Text>
                  <Text style={styles.tooltipText}>Mode: Manual</Text>
                  <Text style={styles.tooltipText}>Location: Counter 1</Text>
                </View>
              )}
            </View>
          </View>

          <View style={styles.rightPanel}>
            <Text style={styles.infoTitle}>Tasks Assigned</Text>
            <View style={styles.tasksBox}>
              {tasks.length > 0 ? (
                tasks.map((task, index) => (
                  <Text key={index} style={styles.taskText}>{task}</Text>
                ))
              ) : (
                <Text style={styles.taskText}>No tasks assigned</Text>
              )}
            </View>
          </View>
        </View>

        {/* About Circle */}
        <View style={{ position: "relative" }}>
          <Pressable
            style={styles.aboutCircle}
            onPress={() =>
              Platform.OS !== "web" && setShowAbout(!showAbout)
            }
            {...(Platform.OS === "web"
              ? {
                  onMouseEnter: () => setShowAbout(true),
                  onMouseLeave: () => setShowAbout(false),
                }
              : {})}
          >
            <Text style={styles.circleText}>About</Text>
          </Pressable>

          {showAbout && (
            <View style={styles.tooltipAboveRight}>
              <Text style={styles.tooltipText}>
                This app controls the robot.
              </Text>
              <Text style={styles.tooltipText}>Battery: {battery}%</Text>
              <Text style={styles.tooltipText}>Mode: Manual</Text>
              <Text style={styles.tooltipText}>Location: Counter 1</Text>
            </View>
          )}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#050510",
    justifyContent: "flex-start",
    alignItems: "center",
    paddingTop: 16,
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  headerContainer: { width: "95%", maxWidth: 900, marginBottom: 20 },
  logo: { width: 140, height: 140, alignSelf: "center", marginBottom: 12 },
  headerText: {
    color: neon,
    fontSize: 35,
    fontWeight: "700",
    textAlign: "left",
    paddingLeft: 20,
  },
  card: {
    width: "95%",
    maxWidth: 900,
    backgroundColor: "#0d0d1b",
    borderRadius: 14,
    padding: 22,
    borderColor: neon,
    borderWidth: 1.6,
    shadowColor: neon,
    shadowOpacity: 0.75,
    shadowRadius: 18,
    elevation: 18,
    position: "relative",
  },
  backButton: {
    alignSelf: "flex-start",
    marginBottom: 18,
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

  statusBar: {
    position: "absolute",
    top: 20, // slightly down 2px
    right: 15,
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-end",
    zIndex: 10,
  },
  statusItem: { alignItems: "center", justifyContent: "center" },
  connectedDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: neon,
  },
  wifiBars: { flexDirection: "row", alignItems: "flex-end", gap: 2 },
  wifiBar: { width: 3, backgroundColor: neon, marginRight: 1 },
  batteryContainer: {
    width: 40,
    height: 16,
    borderColor: neon,
    borderWidth: 1.2,
    borderRadius: 3,
    position: "relative",
    marginRight: 4,
    justifyContent: "center",
  },
  batteryFill: { height: "100%", borderRadius: 2 },
  batteryTip: {
    width: 4,
    height: 6,
    backgroundColor: neon,
    position: "absolute",
    top: 5,
    right: -4,
    borderRadius: 1,
  },
  batteryTextInside: {
    position: "absolute",
    width: "100%",
    textAlign: "center",
    fontSize: 10,
    fontWeight: "700",
    zIndex: 10,
  },

  mainContent: { flexDirection: "row", justifyContent: "space-between", marginTop: 8 },
  leftPanel: { width: "48%", position: "relative" },
  rightPanel: { width: "48%" },
  infoTitle: { color: "#7d7ca2", marginBottom: 6, fontWeight: "600" },
  infoBox: {
    backgroundColor: "#050510",
    borderColor: neon,
    borderWidth: 1.2,
    borderRadius: 6,
    padding: 10,
    marginBottom: 18,
  },
  infoText: { color: neon },
  button: {
    width: "100%",
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: neon,
    shadowColor: neon,
    shadowOpacity: 1,
    shadowRadius: 14,
    elevation: 14,
    alignItems: "center",
    marginBottom: 16,
  },
  configureButton: {
    backgroundColor: "rgba(0,238,255,0.18)",
    borderColor: neon,
    borderWidth: 1.2,
    shadowOpacity: 0.5,
  },
  buttonText: { color: "#050510", fontWeight: "700" },
  tasksBox: {
    backgroundColor: "#050510",
    borderColor: neon,
    borderWidth: 1.2,
    borderRadius: 8,
    padding: 12,
  },
  taskText: { color: neon, marginBottom: 6 },

  iCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: neon,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#0d0d1b",
  },
  aboutCircle: {
    position: "absolute",
    bottom: 16,
    right: 16,
    width: 70,
    height: 40,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: neon,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#0d0d1b",
    shadowColor: neon,
    shadowOpacity: 0.8,
    shadowRadius: 10,
    elevation: 12,
  },
  circleText: { color: neon, fontWeight: "700", fontSize: 16, textAlign: "center" },

  tooltipAboveLeft: {
    position: "absolute",
    bottom: 50,
    left: 0,
    width: 200,
    backgroundColor: "#0d0d1b",
    borderColor: neon,
    borderWidth: 1.2,
    borderRadius: 8,
    padding: 10,
    shadowColor: neon,
    shadowOpacity: 0.8,
    shadowRadius: 10,
    zIndex: 1000,
  },
  tooltipAboveRight: {
    position: "absolute",
    bottom: 60,
    right: 0,
    width: 220,
    backgroundColor: "#0d0d1b",
    borderColor: neon,
    borderWidth: 1.4,
    borderRadius: 8,
    padding: 12,
    shadowColor: neon,
    shadowOpacity: 0.8,
    shadowRadius: 12,
    elevation: 12,
    zIndex: 1000,
  },
  tooltipText: { color: neon, marginBottom: 4 },
});