import { createContext, use, useCallback, useEffect, useState, type ReactNode } from "react";
import { AppState } from "react-native";

import * as auth from "@/lib/auth";

type SessionContextValue = {
  session: auth.Session | null;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const SessionContext = createContext<SessionContextValue | null>(null);

export function useSession() {
  const value = use(SessionContext);
  if (!value) throw new Error("useSession must be used inside <SessionProvider>");
  return value;
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<auth.Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Restore the saved session on launch.
  useEffect(() => {
    auth
      .loadSession()
      .then(setSession)
      .finally(() => setIsLoading(false));
  }, []);

  // Expire the session if the app comes back to the foreground after it ran out.
  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      if (state !== "active") return;
      setSession((current) => {
        if (current && !auth.isSessionValid(current)) {
          void auth.signOut();
          return null;
        }
        return current;
      });
    });
    return () => sub.remove();
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    setSession(await auth.signIn(email, password));
  }, []);

  const signUp = useCallback(async (name: string, email: string, password: string) => {
    setSession(await auth.signUp(name, email, password));
  }, []);

  const signOut = useCallback(async () => {
    await auth.signOut();
    setSession(null);
  }, []);

  return (
    <SessionContext value={{ session, isLoading, signIn, signUp, signOut }}>
      {children}
    </SessionContext>
  );
}
