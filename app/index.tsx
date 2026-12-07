import { Redirect } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { takeOAuthReturn } from "@/lib/oauthReturn";
import { useAuth } from "@/providers/AuthProvider";
import { colors } from "@/theme";

// Where the app opens. A visitor always starts on the welcome screen, signed in
// or not; the one load that does not is the return trip from Google, which comes
// back already signed in and belongs on the home page.
export default function Index() {
  const { session, loading } = useAuth();
  const [fromGoogle] = useState(() => takeOAuthReturn());

  if (loading) {
    return <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background }}>
      <ActivityIndicator size="large" color={colors.primary} />
    </View>;
  }
  return <Redirect href={session && fromGoogle ? "/(tabs)" : "/(auth)"} />;
}
