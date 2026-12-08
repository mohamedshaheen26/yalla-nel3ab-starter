import * as Clipboard from "expo-clipboard";
import { Platform } from "react-native";

// Copying text has to work in the Android app as well as the browser. The web
// Clipboard API does not exist inside the app, which is why the room's copy
// button silently did nothing on a phone. expo-clipboard is the native path;
// the browser keeps the API it already used.
export async function copyText(text: string): Promise<boolean> {
  try {
    if (Platform.OS === "web" && typeof navigator !== "undefined" && navigator.clipboard) {
      await navigator.clipboard.writeText(text);
      return true;
    }

    await Clipboard.setStringAsync(text);

    return true;
  } catch {
    return false;
  }
}
