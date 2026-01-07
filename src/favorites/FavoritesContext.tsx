import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { arrayRemove, arrayUnion, doc, onSnapshot, setDoc } from "firebase/firestore";

import { ToastAction } from "@/components/ui/toast";
import { toast } from "@/hooks/use-toast";
import { useAuth } from "@/auth/AuthContext";
import { firebaseServices } from "@/lib/firebase";

type FavoritesContextValue = {
  favoriteIds: number[];
  toggleFavorite: (jokeId: number) => Promise<void>;
  removeFavorite: (jokeId: number) => Promise<void>;
  clearAllFavorites: () => Promise<void>;
  isFavorite: (jokeId: number) => boolean;
};

const FavoritesContext = createContext<FavoritesContextValue | null>(null);

function uniqueNumbers(values: number[]): number[] {
  return Array.from(new Set(values)).filter((v) => typeof v === "number" && Number.isFinite(v));
}

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const { user, signInWithGoogle } = useAuth();
  const [favoriteIds, setFavoriteIds] = useState<number[]>([]);

  useEffect(() => {
    if (!user || !firebaseServices.enabled || !firebaseServices.db) {
      setFavoriteIds([]);
      return;
    }

    const ref = doc(firebaseServices.db, "users", user.uid);
    return onSnapshot(
      ref,
      (snap) => {
        const data = snap.data() as { favoriteJokeIds?: unknown } | undefined;
        const ids = Array.isArray(data?.favoriteJokeIds) ? (data?.favoriteJokeIds as number[]) : [];
        setFavoriteIds(uniqueNumbers(ids));
      },
      () => {
        setFavoriteIds([]);
      },
    );
  }, [user]);

  const promptSignIn = () => {
    toast({
      title: "Sign in required",
      description: "Sign in with Google to save favorites.",
      action: (
        <ToastAction altText="Sign in" onClick={() => void signInWithGoogle()}>
          Sign in
        </ToastAction>
      ),
    });
  };

  const toggleFavorite = async (jokeId: number) => {
    if (!user) {
      promptSignIn();
      return;
    }
    if (!firebaseServices.enabled || !firebaseServices.db) {
      toast({
        title: "Firebase not configured",
        description: "Favorites sync is unavailable until Firebase is configured.",
      });
      return;
    }

    const ref = doc(firebaseServices.db, "users", user.uid);
    const currentlyFavorite = favoriteIds.includes(jokeId);

    try {
      await setDoc(
        ref,
        {
          favoriteJokeIds: currentlyFavorite ? arrayRemove(jokeId) : arrayUnion(jokeId),
        },
        { merge: true },
      );

      toast({
        description: currentlyFavorite ? "Removed from favorites" : "Added to favorites! ❤️",
      });
    } catch (err) {
      toast({
        title: "Could not update favorites",
        description: err instanceof Error ? err.message : "Please try again.",
      });
    }
  };

  const removeFavorite = async (jokeId: number) => {
    if (!user) {
      promptSignIn();
      return;
    }
    if (!firebaseServices.enabled || !firebaseServices.db) return;

    const ref = doc(firebaseServices.db, "users", user.uid);

    try {
      await setDoc(ref, { favoriteJokeIds: arrayRemove(jokeId) }, { merge: true });
      toast({ description: "Removed from favorites" });
    } catch (err) {
      toast({
        title: "Could not update favorites",
        description: err instanceof Error ? err.message : "Please try again.",
      });
    }
  };

  const clearAllFavorites = async () => {
    if (!user) {
      promptSignIn();
      return;
    }
    if (!firebaseServices.enabled || !firebaseServices.db) return;

    const ref = doc(firebaseServices.db, "users", user.uid);

    try {
      await setDoc(ref, { favoriteJokeIds: [] }, { merge: true });
      toast({ description: "All favorites cleared" });
    } catch (err) {
      toast({
        title: "Could not clear favorites",
        description: err instanceof Error ? err.message : "Please try again.",
      });
    }
  };

  const value = useMemo<FavoritesContextValue>(
    () => ({
      favoriteIds,
      toggleFavorite,
      removeFavorite,
      clearAllFavorites,
      isFavorite: (jokeId) => favoriteIds.includes(jokeId),
    }),
    [favoriteIds],
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites() {
  const ctx = useContext(FavoritesContext);
  if (!ctx) throw new Error("useFavorites must be used within a FavoritesProvider");
  return ctx;
}
