import { View } from "react-native";

import { useLanguage } from "@/providers/LanguageProvider";

import { GuestNameForm } from "./components/GuestNameForm";
import { GuestStartActions } from "./components/GuestStartActions";
import { LanguageToggle } from "./components/LanguageToggle";
import { WelcomeHero } from "./components/WelcomeHero";
import { useGuestEntry } from "./useGuestEntry";
import { styles } from "./welcome.styles";

export function WelcomeScreen() {
  const { t, language, toggleLanguage } = useLanguage();

  const {
    busy,
    askingName,
    name,
    error,
    continueAsGuest,
    handleStart,
    handleChangeName,
    startAskingName,
  } = useGuestEntry();

  return (
    <View style={styles.container}>
      <LanguageToggle
        label={language === "ar" ? "EN" : "عربي"}
        onPress={toggleLanguage}
      />

      <WelcomeHero title={t("appName")} subtitle={t("tagline")} />

      {askingName ? (
        <GuestNameForm
          title={t("whatsYourName")}
          hint={t("nameWillShow")}
          placeholder={t("yourName")}
          submitLabel={t("startPlaying")}
          skipLabel={t("skipName")}
          name={name}
          error={error}
          busy={busy}
          onChangeName={handleChangeName}
          onSubmit={handleStart}
          onSkip={() => void continueAsGuest()}
        />
      ) : (
        <View style={styles.actions}>
          <GuestStartActions
            playAsGuestLabel={t("playAsGuest")}
            loginLabel={t("loginOrCreate")}
            note={t("guestNote")}
            disabled={busy}
            onPlayAsGuest={startAskingName}
          />
        </View>
      )}
    </View>
  );
}
