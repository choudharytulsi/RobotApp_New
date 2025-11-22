import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import { View, Text, Button } from "react-native";
import GoogleLoginScreen from "./src/GoogleLoginScreen";

function HomeScreen({ navigation }) {
  return (
    <View style={{ flex:1, justifyContent:"center", alignItems:"center" }}>
      <Text style={{ fontSize:22, marginBottom:20 }}>Welcome to Robot App 🤖</Text>
      <Button title="Go to Google Login" onPress={() => navigation.navigate("GoogleLogin")} />
    </View>
  );
}

const Stack = createStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Home">
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="GoogleLogin" component={GoogleLoginScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
