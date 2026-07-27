import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "../services/supabase";
import Auth from "../pages/Auth";

const AuthContext = createContext(null);

// Single source of truth for the Supabase session, shared app-wide so the
// header avatar, the search-gating checks, and the live-data refetches all
// react to the same login/logout event instead of each polling separately.
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState("login");

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => sub.subscription.unsubscribe();
  }, []);

  const openAuth = (mode = "login") => {
    setAuthMode(mode);
    setAuthOpen(true);
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    localStorage.removeItem("token");
  };

  return (
    <AuthContext.Provider value={{ user, openAuth, signOut }}>
      {children}
      <Auth
        key={authMode}
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
        showHero={false}
        initialMode={authMode}
      />
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
