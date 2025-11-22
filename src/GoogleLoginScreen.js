import React, {useEffect, useState} from "react";
import {View, Button, Text, Image, StyleSheet} from "react-native";
import * as AuthSession from "expo-auth-session";

const clientId = "411949353443-5demhhom9be2gs5snufs3hqvidk5sdm0.apps.googleusercontent.com";
const redirectUri = AuthSession.makeRedirectUri({ useProxy: true });

export default function GoogleLoginScreen() {
  const [userInfo, setUserInfo] = useState(null);

  const discovery = { 
    authorizationEndpoint: "https://accounts.google.com/o/oauth2/v2/auth",
    tokenEndpoint: "https://oauth2.googleapis.com/token",
    userInfoEndpoint: "https://www.googleapis.com/oauth2/v3/userinfo"
  };

  const [request, response, promptAsync] = AuthSession.useAuthRequest(
    {
      clientId,
      redirectUri,
      responseType: "token",
      scopes: ["openid", "profile", "email"],
    },
    discovery
  );

  useEffect(() => {
    if (response?.type === "success") {
      const accessToken = response.params.access_token;
      fetch(discovery.userInfoEndpoint, {
        headers: { Authorization: `Bearer ${accessToken}` }
      })
      .then(res => res.json())
      .then(data => setUserInfo(data))
      .catch(err => console.error(err));
    }
  }, [response]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Login with Google</Text>
      <Button title="Login with Google" disabled={!request} onPress={() => promptAsync({ useProxy: true })} />
      {userInfo && (
        <View style={styles.profile}>
          <Image source={{ uri: userInfo.picture }} style={styles.avatar} />
          <Text style={styles.name}>{userInfo.name}</Text>
          <Text style={styles.email}>{userInfo.email}</Text>
          <Button title="Logout" onPress={() => setUserInfo(null)} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex:1, justifyContent:"center", alignItems:"center", padding:20, backgroundColor:"#fff" },
  title: { fontSize:20, marginBottom:20 },
  profile: { marginTop:20, alignItems:"center" },
  avatar: { width:100, height:100, borderRadius:50 },
  name: { fontSize:16, marginTop:8 },
  email: { fontSize:14, color:"#666" }
});
