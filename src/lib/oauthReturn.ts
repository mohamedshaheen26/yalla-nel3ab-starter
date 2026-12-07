// A note left before the browser leaves for Google's consent screen. The client
// reads the tokens when it comes back, and this tells that one load to finish on
// the home page instead of the welcome screen, which is where every other open
// starts.
const KEY = "el3abha:google-return";

export function markOAuthReturn() {
  try {
    localStorage.setItem(KEY, "1");
  } catch {
    // No storage, as on the phone build: the note only matters for the web
    // return trip, and there the storage is there.
  }
}

export function takeOAuthReturn(): boolean {
  try {
    const pending = localStorage.getItem(KEY) === "1";

    if (pending) localStorage.removeItem(KEY);

    return pending;
  } catch {
    return false;
  }
}
