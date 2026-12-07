import {
  Cairo_400Regular,
  Cairo_500Medium,
  Cairo_600SemiBold,
  Cairo_700Bold,
  Cairo_800ExtraBold,
  useFonts as useCairo,
} from "@expo-google-fonts/cairo";
import {
  JetBrainsMono_600SemiBold,
  JetBrainsMono_700Bold,
  useFonts as useJetBrains,
} from "@expo-google-fonts/jetbrains-mono";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { View } from "react-native";

import { AuthProvider } from "@/providers/AuthProvider";
import { LanguageProvider, useLanguage } from "@/providers/LanguageProvider";
import { colors } from "@/theme";
import { ThemeProvider, useTheme } from "@/theme/ThemeProvider";

export default function RootLayout() {
  const [cairoLoaded] = useCairo({
    Cairo_400Regular,
    Cairo_500Medium,
    Cairo_600SemiBold,
    Cairo_700Bold,
    Cairo_800ExtraBold,
  });
  const [monoLoaded] = useJetBrains({ JetBrainsMono_600SemiBold, JetBrainsMono_700Bold });

  const fontsLoaded = cairoLoaded && monoLoaded;

  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <AppShell fontsLoaded={fontsLoaded} />
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}

// Kept inside the theme provider so the status bar and the loading background
// follow the chosen scheme instead of flashing the wrong colour on launch.
function AppShell({ fontsLoaded }: { fontsLoaded: boolean }) {
  const { isDark, colors: palette } = useTheme();
  const { language } = useLanguage();
  const direction = language === "ar" ? "rtl" : "ltr";

  if (!fontsLoaded) {
    return <View style={{ flex: 1, backgroundColor: palette.background }} />;
  }

  return (
    <View style={{ flex: 1, direction, backgroundColor: palette.background }}>
      <StatusBar style={isDark ? "light" : "dark"} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: palette.background } }}>
        {/* No swipe back off a room or a round: both ask before they let a
            player go, and the gesture cannot ask. */}
        <Stack.Screen name="room/[id]" options={{ gestureEnabled: false }} />
        <Stack.Screen name="game/[id]" options={{ gestureEnabled: false }} />
      </Stack>
    </View>
  );
}

export { colors };
