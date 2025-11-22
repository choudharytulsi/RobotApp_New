import React, { useState, useRef, useMemo, useLayoutEffect, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  PanResponder,
  ScrollView,
  useWindowDimensions,
  StatusBar,
  Image,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { useNavigation } from "@react-navigation/native";
import { api } from "../utils/api";
import AsyncStorage from "@react-native-async-storage/async-storage";

const neon = "rgba(0, 238, 255, 0.8)";
const CARD_BG = "#0d0d1b";
const APP_BG = "#050510";
const ACCENT_TEXT = "#a855ff";
const MOBILE_BREAKPOINT = 600;

const MAX_CONTENT_WIDTH = 900;
const PADDING = 16;
const CARD_GAP = 16;

const COUNTERS = [
  "Counter 1", "Counter 2", "Counter 3", "Counter 4",
  "Counter 5", "Counter 6", "Counter 7", "Counter 8",
  "Counter 9", "Counter 10", "Main Door", "Docking Station",
];

const ManualMode = () => {
  const router = useRouter();
  const navigation = useNavigation();
  const [selectedCounter, setSelectedCounter] = useState(COUNTERS[0]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [userId, setUserId] = useState<number | null>(null);
  const [joystickX, setJoystickX] = useState(0);
  const [joystickY, setJoystickY] = useState(0);

  useLayoutEffect(() => {
    navigation.setOptions({ headerShown: false });
  }, []);

  useEffect(() => {
    loadUserId();
  }, []);

  const loadUserId = async () => {
    try {
      const storedUserId = await AsyncStorage.getItem("user_id");
      if (storedUserId) {
        setUserId(parseInt(storedUserId));
      }
    } catch (error) {
      console.error("Error loading user ID:", error);
    }
  };

  const sendManualCommand = async (
    action: string,
    arrowDirection?: string
  ) => {
    if (!userId) {
      Alert.alert("Error", "User not logged in");
      return;
    }

    try {
      const response = await api.manualModeCommand(userId, {
        counter_name: selectedCounter,
        action: action,
        joystick_x: joystickX !== 0 ? joystickX : undefined,
        joystick_y: joystickY !== 0 ? joystickY : undefined,
        arrow_direction: arrowDirection,
      });

      if (response.status === "success") {
        console.log("Command executed:", response.data);
        // Optionally show success message
        if (action === "emergency_stop") {
          Alert.alert("Emergency Stop", "Robot stopped successfully");
        } else if (action === "return_to_dock") {
          Alert.alert("Return to Dock", "Robot returning to docking station");
        }
      } else {
        Alert.alert("Error", response.message || "Command failed");
      }
    } catch (error: any) {
      console.error("Manual command error:", error);
      Alert.alert("Error", "Failed to send command. Please try again.");
    }
  };

  const handleGo = () => {
    sendManualCommand("go");
  };

  const handleEmergencyStop = () => {
    Alert.alert(
      "Emergency Stop",
      "Are you sure you want to emergency stop the robot?",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Stop", style: "destructive", onPress: () => sendManualCommand("emergency_stop") },
      ]
    );
  };

  const handleReturnToDock = () => {
    sendManualCommand("return_to_dock");
  };

  const handleArrowDirection = (direction: string) => {
    sendManualCommand("go", direction);
  };

  const { width: screenWidth } = useWindowDimensions(); 
  const IS_TABLET = screenWidth > MOBILE_BREAKPOINT;
  const getResponsiveSize = (mobileSize: number, tabletSize: number) =>
    IS_TABLET ? tabletSize : mobileSize;

  const pan = useRef(new Animated.ValueXY()).current;
  const JOYSTICK_CONTAINER_SIZE = getResponsiveSize(screenWidth * 0.55, 220); 
  const JOYSTICK_SIZE = JOYSTICK_CONTAINER_SIZE * 0.45;
  const JOYSTICK_RADIUS = JOYSTICK_SIZE / 2;
  const BOUNDARY = (JOYSTICK_CONTAINER_SIZE * 0.5) - JOYSTICK_RADIUS;

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderMove: (e, gestureState) => {
          let { dx, dy } = gestureState;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance > BOUNDARY) {
            const angle = Math.atan2(dy, dx);
            dx = BOUNDARY * Math.cos(angle);
            dy = BOUNDARY * Math.sin(angle);
          }
          pan.setValue({ x: dx, y: dy });
        },
        onPanResponderRelease: () => {
          Animated.spring(pan, {
            toValue: { x: 0, y: 0 },
            useNativeDriver: false,
            friction: 4,
            tension: 50,
          }).start();
        },
      }),
    [pan, BOUNDARY, JOYSTICK_RADIUS]
  );

  const DropdownList = ({
    items,
    selectedItem,
    onSelect,
  }: {
    items: string[];
    selectedItem: string;
    onSelect: (item: string) => void;
  }) => (
    <View style={localStyles.dropdownList}>
      <ScrollView style={{ maxHeight: 150 }}>
        {items.map((item) => (
          <TouchableOpacity
            key={item}
            style={[
              localStyles.dropdownItem,
              item === selectedItem && localStyles.dropdownItemSelected,
            ]}
            onPress={() => {
              onSelect(item);
              setDropdownOpen(false); 
            }}
          >
            <Text
              style={[
                localStyles.dropdownItemText,
                item === selectedItem && localStyles.dropdownItemTextSelected,
              ]}
            >
              {item}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  return (
    <View style={localStyles.container}>
      <StatusBar hidden={true} />

      <ScrollView contentContainerStyle={localStyles.contentContainer}>
        {/* LOGO CENTERED ABOVE CARD */}
        <View style={localStyles.logoContainer}>
          <Image
            source={require("../logo/logo.png")} // replace with your logo path
            style={localStyles.logo}
            resizeMode="contain"
          />
        </View>

        {/* MANUAL MODE TEXT LEFT-ALIGNED WITH CARD */}
        <View style={localStyles.headerTextContainer}>
          <Text style={localStyles.headerText}>Manual Mode</Text>
        </View>

        <View style={localStyles.outerCard}>
          {/* Back Button */}
          <TouchableOpacity
            style={localStyles.backButtonWrapper}
            onPress={() => router.push("/mode")}
          >
            <Text style={localStyles.backText}>← Back</Text>
          </TouchableOpacity>

          {/* TOP CARD */}
          <View style={[localStyles.topCard, { flexDirection: IS_TABLET ? "row" : "column" }]}>
            {/* Robot Navigation */}
            <View style={[localStyles.navContainer, { minWidth: IS_TABLET ? 180 : "100%", width: IS_TABLET ? "auto" : "100%" }]}>
              <Text style={localStyles.cardTitle}>Robot Navigation</Text>
              <TouchableOpacity
                style={localStyles.dropdownToggle}
                onPress={() => setDropdownOpen(!dropdownOpen)}
              >
                <Text style={localStyles.selectedCounter}>{selectedCounter}</Text>
                <Text style={localStyles.dropdownArrow}>{dropdownOpen ? "▲" : "▼"}</Text>
              </TouchableOpacity>
              {dropdownOpen && (
                <DropdownList
                  items={COUNTERS}
                  selectedItem={selectedCounter}
                  onSelect={setSelectedCounter}
                />
              )}
              <TouchableOpacity style={localStyles.goButton} onPress={handleGo}>
                <Text style={localStyles.goButtonText}>Go</Text>
              </TouchableOpacity>
            </View>

            {/* Camera Feed */}
            <View style={[localStyles.cameraContainer, { flex: IS_TABLET ? 2 : 1, width: IS_TABLET ? "auto" : "100%", justifyContent: "center" }]}>
              <Text style={localStyles.cameraText}>Live Camera Feed</Text>
            </View>

            {/* Command Buttons */}
            <View style={[localStyles.buttonContainer, { minWidth: IS_TABLET ? 150 : "100%", width: IS_TABLET ? "auto" : "100%", justifyContent: "center" }]}>
              <TouchableOpacity 
                style={[localStyles.controlButton, localStyles.dangerButton]}
                onPress={handleEmergencyStop}
              >
                <Text style={localStyles.buttonText}>Emergency Stop 🚨</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[localStyles.controlButton, localStyles.infoButton]}
                onPress={handleReturnToDock}
              >
                <Text style={localStyles.buttonText}>Return to Dock</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Space between top and bottom */}
          <View style={{ height: CARD_GAP }} />

          {/* BOTTOM CARD */}
          <View style={[localStyles.bottomCard, { flexDirection: IS_TABLET ? "row" : "column" }]}>
            {/* Joystick */}
            <View style={[localStyles.joystickContainer, { width: JOYSTICK_CONTAINER_SIZE, height: JOYSTICK_CONTAINER_SIZE }]}>
              <Text style={localStyles.cardTitle}>Joystick Control</Text>
              <View style={localStyles.joystickBase}>
                <Animated.View
                  style={[
                    localStyles.joystick,
                    {
                      width: JOYSTICK_SIZE,
                      height: JOYSTICK_SIZE,
                      borderRadius: JOYSTICK_RADIUS,
                      transform: [{ translateX: pan.x }, { translateY: pan.y }],
                    },
                  ]}
                  {...panResponder.panHandlers}
                />
              </View>
            </View>

            {/* Arrow Controls */}
            <View style={[localStyles.arrowContainer, { minWidth: IS_TABLET ? 250 : "100%", maxWidth: IS_TABLET ? "50%" : "100%", paddingVertical: IS_TABLET ? 0 : 20 }]}>
              <Text style={localStyles.cardTitle}>Arrow Controls</Text>
              <TouchableOpacity 
                style={localStyles.arrowButton}
                onPress={() => handleArrowDirection("up")}
              >
                <Text style={localStyles.arrowText}>↑</Text>
              </TouchableOpacity>
              <View style={[localStyles.horizontalArrows, { width: IS_TABLET ? 200 : "80%" }]}>
                <TouchableOpacity 
                  style={localStyles.arrowButton}
                  onPress={() => handleArrowDirection("left")}
                >
                  <Text style={localStyles.arrowText}>←</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={localStyles.arrowButton}
                  onPress={() => handleArrowDirection("right")}
                >
                  <Text style={localStyles.arrowText}>→</Text>
                </TouchableOpacity>
              </View>
              <TouchableOpacity 
                style={localStyles.arrowButton}
                onPress={() => handleArrowDirection("down")}
              >
                <Text style={localStyles.arrowText}>↓</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default ManualMode;

const localStyles = StyleSheet.create({
  container: { flex: 1, backgroundColor: APP_BG },
  contentContainer: { padding: PADDING, paddingBottom: PADDING + 12, alignItems: "center" },

  /* LOGO CENTERED */
  logoContainer: {
    alignItems: "center",
    marginBottom: 4,
  },
  logo: {
    width: 140,
    height: 140,
  },

  /* MANUAL MODE TEXT LEFT-ALIGNED WITH CARD */
  headerTextContainer: {
    width: "100%",
    maxWidth: MAX_CONTENT_WIDTH,
    marginBottom: 12,
  },
  headerText: {
    fontSize: 28,
    fontWeight: "700",
    color: neon,
    textShadowColor: neon,
    textShadowRadius: 4,
    paddingLeft: 10,
    paddingBottom: 2,
  },

  outerCard: {
    width: "100%",
    maxWidth: MAX_CONTENT_WIDTH,
    borderWidth: 1.6,
    borderColor: neon,
    borderRadius: 12,
    padding: PADDING,
  },

  backButtonWrapper: {
    backgroundColor: CARD_BG,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: neon,
    paddingVertical: 6,
    paddingHorizontal: 10,
    alignSelf: "flex-start",
    marginBottom: 12,
  },
  backText: { color: neon, fontWeight: "700", fontSize: 16 },

  topCard: { backgroundColor: CARD_BG, borderRadius: 14, padding: PADDING, justifyContent: "space-between", gap: PADDING, borderColor: neon, borderWidth: 1.6, shadowColor: neon, shadowOpacity: 0.5, shadowRadius: 10, elevation: 10 },
  bottomCard: { backgroundColor: CARD_BG, borderRadius: 14, padding: PADDING, justifyContent: "space-around", alignItems: "center", gap: PADDING, borderColor: neon, borderWidth: 1.6, shadowColor: neon, shadowOpacity: 0.5, shadowRadius: 10, elevation: 10 },

  cardTitle: { color: neon, fontWeight: "700", fontSize: 16, marginBottom: 8, textShadowColor: neon, textShadowRadius: 6 },

  navContainer: { flex: 1, zIndex: 10, gap: 12 },
  dropdownToggle: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 10, paddingHorizontal: 12, borderWidth: 1.4, borderColor: neon, borderRadius: 8, backgroundColor: "rgba(0, 238, 255, 0.09)" },
  selectedCounter: { color: "#ffffffff", fontWeight: "600", fontSize: 14 },
  dropdownArrow: { color: neon, fontSize: 12, marginLeft: 8 },
  dropdownList: { position: "absolute", top: 50, left: 0, width: "100%", backgroundColor: CARD_BG, borderWidth: 1, borderColor: neon, borderRadius: 8, zIndex: 1000, shadowColor: neon, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.8, shadowRadius: 6, elevation: 6 },
  dropdownItem: { paddingVertical: 10, paddingHorizontal: 12 },
  dropdownItemSelected: { backgroundColor: "rgba(0, 238, 255, 0.2)" },
  dropdownItemText: { color: ACCENT_TEXT, fontSize: 14 },
  dropdownItemTextSelected: { fontWeight: "700", color: neon },

  cameraContainer: { aspectRatio: 1.6, backgroundColor: "rgba(0, 238, 255, 0.05)", borderWidth: 1, borderColor: "rgba(0, 238, 255, 0.3)", borderRadius: 12, justifyContent: "center", alignItems: "center" },
  cameraText: { color: "#6b6a8f", fontWeight: "700", fontSize: 14 },

  buttonContainer: { flex: 1, justifyContent: "center", gap: 20 },
  controlButton: { paddingVertical: 14, paddingHorizontal: 10, borderRadius: 8, alignItems: "center", justifyContent: "center", minHeight: 48, width: "100%" },
  dangerButton: { backgroundColor: "#db4437" },
  infoButton: { backgroundColor: "#0078d4" },
  goButton: { backgroundColor: "#28a745", borderRadius: 8, paddingVertical: 14, alignItems: "center", justifyContent: "center", marginTop: 5 , width: "80%", alignSelf: "center"},
  goButtonText: { color: "#fff", fontWeight: "700", fontSize: 14 },
  buttonText: { color: "#fff", fontWeight: "700", fontSize: 14, textAlign: "center" },

  joystickContainer: { backgroundColor: CARD_BG, borderRadius: 12, justifyContent: "flex-start", alignItems: "center", padding: PADDING, aspectRatio: 1, borderWidth: 1, borderColor: "rgba(0, 238, 255, 0.3)" },
  joystickBase: { flex: 1, width: "100%", justifyContent: "center", alignItems: "center", backgroundColor: "rgba(0, 238, 255, 0.05)", borderRadius: 12 },
  joystick: { backgroundColor: neon, shadowColor: neon, shadowOpacity: 1, shadowRadius: 8 },

  arrowContainer: { flex: 1, justifyContent: "center", alignItems: "center", gap: 12 },
  horizontalArrows: { flexDirection: "row", justifyContent: "space-between", alignSelf: "center" },
  arrowButton: { width: 60, height: 60, backgroundColor: neon, borderRadius: 8, justifyContent: "center", alignItems: "center", shadowColor: neon, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.8, shadowRadius: 8, elevation: 8 },
  arrowText: { color: APP_BG, fontWeight: "700", fontSize: 24 },
});