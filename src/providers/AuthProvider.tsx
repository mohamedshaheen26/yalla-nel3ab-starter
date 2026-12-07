import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

type AuthContextValue = {
  session: Session | null;
  user: User | null;
  loading: boolean;
  signInAsGuest: () => Promise<void>;
  updateDisplayName: (name: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
};
const AuthContext = createContext<AuthContextValue | null>(null);

// Every anonymous user is created as "Guest", which makes players impossible to
// tell apart on the results screen. Give each guest a stable, readable name
// derived from their user id and store it on their profile.
export function guestDisplayName(userId: string) {
  return `لاعب ${userId.slice(-4).toUpperCase()}`;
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
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
      if (data.session?.user) void ensureGuestDisplayName(data.session.user);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setLoading(false);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  async function signInAsGuest() {
    // Already signed in (for example a retry after the name could not be
    // saved): keep the same anonymous user instead of creating another one.
    const { data: current } = await supabase.auth.getSession();

    if (current.session?.user) {
      await ensureGuestDisplayName(current.session.user);
      return;
    }

    const { data, error } = await supabase.auth.signInAnonymously();
    if (error) throw error;
    if (data.user) await ensureGuestDisplayName(data.user);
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
  }
  async function signIn(email: string, password: string) {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
  }
  async function signUp(email: string, password: string) {
    const { error } = await supabase.auth.signUp({ email, password });
    if (error) throw error;
  }
  async function signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  }

  return <AuthContext.Provider value={{
      session,
      user: session?.user ?? null,
      loading,
      signInAsGuest,
      updateDisplayName,
      signIn,
      signUp,
      signOut,
    }}>{children}</AuthContext.Provider>;
}
export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider");
  return value;
}