import { AuthProvider } from "@/providers/AuthProvider";
import { LanguageProvider } from "@/providers/LanguageProvider";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import Toast from "react-native-toast-message";

export default function RootLayout() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <StatusBar style='auto' />
        <Stack screenOptions={{ headerShown: false }} />
        <Toast />
      </AuthProvider>
    </LanguageProvider>
  );
}
