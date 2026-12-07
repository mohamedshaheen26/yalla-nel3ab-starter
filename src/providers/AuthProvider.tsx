import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { Platform } from "react-native";
import { GENERATED_GUEST_NAME } from "@/constants/guestName";
import { applyProfileAvatar, defaultAvatarKey } from "@/lib/avatar";
import { guestDisplayName } from "@/lib/guestName";
import { supabase } from "@/lib/supabase";

type AuthContextValue = {
  session: Session | null;
  user: User | null;
  // Name the guest typed in the entry flow. Null when they have none yet.
  displayName: string | null;
  loading: boolean;
  signInAsGuest: () => Promise<void>;
  updateDisplayName: (name: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, displayName?: string) => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  // The recovery mail comes back with a pair of tokens instead of a session,
  // because the client does not read the URL by itself.
  restoreSession: (accessToken: string, refreshToken: string) => Promise<void>;
  changePassword: (password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
};
const AuthContext = createContext<AuthContextValue | null>(null);

// Guards the first guest sign-in against a second pass that starts before the
// first one has landed.
let startingGuest = false;

// Every account has a profile row: the database trigger writes one when the
// account is made, and this repairs an account that was made before it.
async function ensureProfileRow(user: User) {
  const { data, error } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", user.id)
    .maybeSingle();

  if (error) {
    console.warn("Could not read the profile:", error.message);
    return;
  }

  if (data) return;

  const meta = user.user_metadata ?? {};
  const fromMeta = [meta.display_name, meta.full_name, meta.name].find(
    (value): value is string => typeof value === "string" && value.trim().length > 0,
  );
  const name =
    fromMeta?.trim() ||
    (user.email ? user.email.split("@")[0] : user.is_anonymous ? "Guest" : "Player");

  const { error: insertError } = await supabase.from("profiles").insert({
    id: user.id,
    display_name: name,
    avatar_key: defaultAvatarKey(user.id),
  });

  if (insertError) console.warn("Could not create the profile:", insertError.message);
}

// The name and the avatar the account carries. A generated guest name is not a
// name the player chose, so it reads as none.
async function loadProfile(user: User | null) {
  if (!user) return null;

  // The whole row, so the name still reads on a database that has not run
  // profile_avatar.sql yet; the avatar is ignored there.
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (error) {
    console.warn("Could not read the profile:", error.message);
    return null;
  }

  applyProfileAvatar(data?.avatar_key);

  const name = (data?.display_name ?? "").trim();

  return name && !GENERATED_GUEST_NAME.test(name) ? name : null;
}

async function ensureGuestDisplayName(user: User) {
  if (!user.is_anonymous) return;

  const { data, error } = await supabase
    .from("profiles")
    .select("display_name")
    .eq("id", user.id)
    .maybeSingle();

  if (error) {
    console.warn("Could not read guest profile:", error.message);
    return;
  }

  if (data?.display_name && data.display_name !== "Guest") return;

  const { error: updateError } = await supabase
    .from("profiles")
    .update({ display_name: guestDisplayName(user.id) })
    .eq("id", user.id);

  if (updateError) {
    console.warn("Could not set guest display name:", updateError.message);
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [displayName, setDisplayName] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void (async () => {
      const { data } = await supabase.auth.getSession();

      // The app opens on the home page, so a visitor who has never signed in
      // starts as a guest and can play at once; the bar offers the way into a
      // real account.
      if (!data.session && !startingGuest) {
        startingGuest = true;
        try {
          await signInAsGuest();
        } finally {
          startingGuest = false;
        }
      }

      const { data: current } = await supabase.auth.getSession();

      setSession(current.session);
      setLoading(false);

      if (current.session?.user) {
        await ensureGuestDisplayName(current.session.user);
        setDisplayName(await loadProfile(current.session.user));
      }
    })();

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setLoading(false);

      if (!nextSession) {
        // Signed out from the player menu: the app stays usable, so the player
        // comes back as a guest rather than landing on a dead screen. Deferred,
        // because the client does not take another call from inside this one.
        setDisplayName(null);
        setTimeout(() => {
          void signInAsGuest().catch(() => undefined);
        }, 0);
        return;
      }

      // A new account gets its row here too, so the name and the avatar are on
      // the account from the first moment it is signed in.
      void (async () => {
        if (nextSession.user) await ensureProfileRow(nextSession.user);

        const name = await loadProfile(nextSession.user);

        // A name the player typed a moment ago outranks a read that started
        // before it was saved, so an empty read only clears the name when
        // nobody is signed in.
        if (name) setDisplayName(name);
      })();
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  async function signInAsGuest() {
    // Already signed in (for example a retry after the name could not be
    // saved): keep the same anonymous user instead of creating another one.
    const { data: current } = await supabase.auth.getSession();

    if (current.session?.user) {
      await ensureProfileRow(current.session.user);
      await ensureGuestDisplayName(current.session.user);
      return;
    }

    const { data, error } = await supabase.auth.signInAnonymously();
    if (error) throw error;
    if (data.user) {
      await ensureProfileRow(data.user);
      await ensureGuestDisplayName(data.user);
    }
  }

  async function updateDisplayName(name: string) {
    const trimmed = name.trim();
    if (!trimmed) return;

    const { data, error } = await supabase.auth.getUser();
    if (error) throw error;
    if (!data.user) throw new Error("Authentication required");

    const { error: updateError } = await supabase
      .from("profiles")
      .update({ display_name: trimmed })
      .eq("id", data.user.id);

    if (updateError) throw updateError;

    setDisplayName(trimmed);
  }
  async function signIn(email: string, password: string) {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
  }
  async function signUp(email: string, password: string, displayName?: string) {
    // The name travels with the sign-up, so the row the database writes for a
    // new account already has it instead of the player renaming themselves.
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: displayName ? { data: { display_name: displayName } } : undefined,
    });
    if (error) throw error;
  }
  // Supabase sends its own recovery mail. On the web the link comes back to the
  // page that asked for it.
  async function sendPasswordReset(email: string) {
    const { error } = await supabase.auth.resetPasswordForEmail(
      email,
      // The mail's link lands on the card that sets the new password.
      Platform.OS === "web"
        ? { redirectTo: `${window.location.origin}/change-password` }
        : undefined,
    );
    if (error) throw error;
  }
  async function restoreSession(accessToken: string, refreshToken: string) {
    const { error } = await supabase.auth.setSession({
      access_token: accessToken,
      refresh_token: refreshToken,
    });
    if (error) throw error;
  }
  async function changePassword(password: string) {
    const { error } = await supabase.auth.updateUser({ password });
    if (error) throw error;
  }
  async function signInWithGoogle() {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: Platform.OS === "web" ? window.location.origin : undefined,
      },
    });
    if (error) throw error;
  }
  async function signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  }

  return <AuthContext.Provider value={{
      session,
      user: session?.user ?? null,
      displayName,
      loading,
      signInAsGuest,
      updateDisplayName,
      signIn,
      signUp,
      sendPasswordReset,
      restoreSession,
      changePassword,
      signInWithGoogle,
      signOut,
    }}>{children}</AuthContext.Provider>;
}
export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider");
  return value;
}