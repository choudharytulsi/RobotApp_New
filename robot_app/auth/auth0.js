import * as AuthSession from "expo-auth-session";
import { Platform } from "react-native";

const redirectUri =
  Platform.OS === "web"
    ? "http://localhost:8081/callback"
    : AuthSession.makeRedirectUri({
        scheme: "robotapp",
        path: "redirect",
      });


export const auth0Config = {
  domain: "dev-4j6fp0zsuuxa5iqn.us.auth0.com",
  clientId: "etcyjJokQJfFs40cKJ2zJRhzBKmPSAP2",
  redirectUri,
};
