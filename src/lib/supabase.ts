import "react-native-url-polyfill/auto";
import "expo-sqlite/localStorage/install";
import { createClient } from "@supabase/supabase-js";

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !key) {
  console.warn("Supabase env vars are missing. Add them to .env before using authentication.");
}

export const supabase = createClient(
  url || "https://example.supabase.co",
  key || "missing-publishable-key",
  {
    auth: {
      storage: localStorage,
      autoRefreshToken: true,
      persistSession: true,
      // The client reads the tokens that come back from Google, so the player
      // who returns from the consent screen is signed in on the spot. The card
      // that sets a new password reads its own recovery link, so the client
      // stays off that one page: it is the only thing that may consume it.
      detectSessionInUrl: (url) => !url.pathname.startsWith("/change-password")
    }
  }
);