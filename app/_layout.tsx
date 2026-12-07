import {
  Alexandria_700Bold,
  Alexandria_800ExtraBold,
  useFonts as useAlexandria,
} from "@expo-google-fonts/alexandria";
import {
  IBMPlexSansArabic_400Regular,
  IBMPlexSansArabic_500Medium,
  IBMPlexSansArabic_600SemiBold,
  useFonts as useIbmPlex,
} from "@expo-google-fonts/ibm-plex-sans-arabic";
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
  const [alexandriaLoaded] = useAlexandria({ Alexandria_700Bold, Alexandria_800ExtraBold });
  const [ibmLoaded] = useIbmPlex({
    IBMPlexSansArabic_400Regular,
    IBMPlexSansArabic_500Medium,
    IBMPlexSansArabic_600SemiBold,
  });
  const [monoLoaded] = useJetBrains({ JetBrainsMono_600SemiBold, JetBrainsMono_700Bold });

  const fontsLoaded = alexandriaLoaded && ibmLoaded && monoLoaded;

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
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: palette.background } }} />
    </View>
  );
}

export { colors };
