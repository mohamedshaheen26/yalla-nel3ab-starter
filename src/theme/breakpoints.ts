import { useWindowDimensions } from "react-native";

// One breakpoint for the whole app: below it the phone layout from the mobile
// exports, from it up the wider layout from the desktop exports.
export const DESKTOP_MIN_WIDTH = 1024;

// 72rem at the browser's default 16px root.
export const CONTENT_MAX_WIDTH = 1152;

export function useIsDesktop() {
  const { width } = useWindowDimensions();

  return width >= DESKTOP_MIN_WIDTH;
}
