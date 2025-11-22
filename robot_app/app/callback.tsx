import { useEffect } from "react";
import axios from "axios";
import { useRouter } from "expo-router";
import { auth0Config } from "../auth/auth0";

export default function CallbackPage() {
  const router = useRouter();

  useEffect(() => {
    const handleAuth = async () => {
      const hash = window.location.hash.replace(/^#/, "");
      const search = window.location.search.replace(/^\?/, "");
      const accessToken =
        new URLSearchParams(hash).get("access_token") ||
        new URLSearchParams(search).get("access_token");

      if (!accessToken) {
        alert("No access token found. Please login again.");
        setTimeout(() => router.replace("/login_page"), 30);
        return;
      }

      try {
        // Fetch profile from Auth0 to get email/name
        const userInfo = await axios.get(
          `https://${auth0Config.domain}/userinfo`,
          { headers: { Authorization: `Bearer ${accessToken}` } }
        );

        const profile = userInfo.data;
        const payload = {
          provider: "google",
          email: profile.email,
          full_name: profile.name || profile.nickname || "Unknown",
          provider_id: profile.sub,
          role: "Developer",
          remember_me: true,
        };

        // Send profile to backend to verify / create user
        const response = await axios.post(
          "http://127.0.0.1:8000/api/auth/social-login",
          payload,
          { headers: { "Content-Type": "application/json" } }
        );

        // Save user in localStorage (web only)
        localStorage.setItem("user", JSON.stringify(response.data.data));

        // Safe navigation delay
        setTimeout(() => router.replace("/dashboard"), 40);
      } catch (error) {
        console.error("Login failed:", error);
        alert("Login failed. Please try again.");
        setTimeout(() => router.replace("/login_page"), 40);
      }
    };

    handleAuth();
  }, []);

  return (
    <div style={{ padding: 30, textAlign: "center" }}>
      <h2>Logging in...</h2>
      <p>Please wait while we process your login.</p>
    </div>
  );
}
