"use client";

// Who's signed in, for any client component: useAuth() gives the customer
// (or null), whether we're still checking, and sign in / up / out.

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { SIGNED_OUT_EVENT, sessionApi } from "@/lib/account";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState("loading"); // loading | signed-in | signed-out

  const apply = useCallback((nextUser) => {
    setUser(nextUser);
    setStatus(nextUser ? "signed-in" : "signed-out");
  }, []);

  const reload = useCallback(async () => {
    try {
      const { user: current } = await sessionApi("");
      apply(current);
      return current;
    } catch (err) {
      apply(null);
      return null;
    }
  }, [apply]);

  useEffect(() => {
    reload();
    const onSignedOut = () => apply(null);
    window.addEventListener(SIGNED_OUT_EVENT, onSignedOut);
    return () => window.removeEventListener(SIGNED_OUT_EVENT, onSignedOut);
  }, [reload, apply]);

  const value = useMemo(() => ({
    user,
    status,
    signedIn: status === "signed-in",
    setUser: apply,
    reload,
    async login(email, password) {
      const { user: signedIn } = await sessionApi("/login", { method: "POST", body: { email, password } });
      apply(signedIn);
      return signedIn;
    },
    async register(details) {
      const { user: created } = await sessionApi("/register", { method: "POST", body: details });
      apply(created);
      return created;
    },
    async logout() {
      try {
        await sessionApi("/logout", { method: "POST" });
      } finally {
        apply(null);
      }
    },
  }), [user, status, apply, reload]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
}
