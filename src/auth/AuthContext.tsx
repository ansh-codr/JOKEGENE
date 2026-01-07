import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { onAuthStateChanged, signInWithPopup, signOut } from "firebase/auth";
import type { User } from "firebase/auth";

import { ToastAction } from "@/components/ui/toast";
import { toast } from "@/hooks/use-toast";
import { firebaseServices } from "@/lib/firebase";

type AuthContextValue = {
  user: User | null;
  isReady: boolean;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  firebaseEnabled: boolean;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (!firebaseServices.enabled || !firebaseServices.auth) {
      setIsReady(true);
      return;
    }

    return onAuthStateChanged(firebaseServices.auth, (nextUser) => {
      setUser(nextUser);
      setIsReady(true);
    });
  }, []);

  const signInWithGoogle = async () => {
    if (!firebaseServices.enabled || !firebaseServices.auth || !firebaseServices.googleProvider) {
      toast({
        title: "Firebase not configured",
        description: "Add VITE_FIREBASE_* env vars to enable Google sign-in.",
      });
      return;
    }

    try {
      await signInWithPopup(firebaseServices.auth, firebaseServices.googleProvider);
    } catch (err) {
      toast({
        title: "Sign in failed",
        description: err instanceof Error ? err.message : "Please try again.",
      });
    }
  };

  const signOutUser = async () => {
    if (!firebaseServices.enabled || !firebaseServices.auth) return;
    try {
      await signOut(firebaseServices.auth);
    } catch (err) {
      toast({
        title: "Sign out failed",
        description: err instanceof Error ? err.message : "Please try again.",
      });
    }
  };

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isReady,
      signInWithGoogle,
      signOutUser,
      firebaseEnabled: firebaseServices.enabled,
    }),
    [user, isReady],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    toast({
      title: "Auth not initialized",
      description: "Wrap your app with <AuthProvider />.",
      action: <ToastAction altText="OK">OK</ToastAction>,
    });
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
