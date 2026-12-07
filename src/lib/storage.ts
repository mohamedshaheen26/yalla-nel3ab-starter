import "expo-sqlite/localStorage/install";

// The app already polyfills localStorage with expo-sqlite on native and uses
// the browser's own on web, so small preferences can share it.
export function readString(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeString(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Storage can be unavailable (private mode): keep the in-memory value.
  }
}
