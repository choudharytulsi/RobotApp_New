import { useEffect } from "react";
import { useRouter } from "expo-router";
import { View, Text, ActivityIndicator, StyleSheet } from "react-native";

export default function Index() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to login page after the router mounts
    setTimeout(() => {
      router.replace("/login_page");
    }, 20);
  }, []);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#00eeff" />
      <Text style={styles.text}>Loading...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#050510",
    justifyContent: "center",
    alignItems: "center",
  },
  text: {
    color: "#00eeff",
    marginTop: 20,
    fontSize: 16,
  },
});
