import { useEffect } from "react";
import { useRouter } from "expo-router";

export default function AuthCallback() {
  const router = useRouter();

  useEffect(() => {
    if (typeof window !== "undefined") {
      const hash = window.location.hash.replace("#", "");
      const params = new URLSearchParams(hash);
      const accessToken = params.get("access_token");

      if (accessToken) {
        localStorage.setItem("auth_token", accessToken);
        router.replace("/dashboard");
      } else {
        router.replace("/login");
      }
    }
  }, []);

  return <></>;
}
