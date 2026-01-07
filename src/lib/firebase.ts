import { initializeApp, getApps } from "firebase/app";
import type { FirebaseApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import type { Auth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import type { Firestore } from "firebase/firestore";

type FirebaseServices = {
  enabled: boolean;
  app: FirebaseApp | null;
  auth: Auth | null;
  db: Firestore | null;
  googleProvider: GoogleAuthProvider | null;
  missingEnv: string[];
};

const requiredEnvKeys = [
  "VITE_FIREBASE_API_KEY",
  "VITE_FIREBASE_AUTH_DOMAIN",
  "VITE_FIREBASE_PROJECT_ID",
  "VITE_FIREBASE_APP_ID",
] as const;

function getMissingEnv(): string[] {
  return requiredEnvKeys.filter((k) => !import.meta.env[k]);
}

const missingEnv = getMissingEnv();

let services: FirebaseServices;

if (missingEnv.length > 0) {
  if (import.meta.env.DEV) {
    // eslint-disable-next-line no-console
    console.warn(
      `[firebase] disabled: missing env vars: ${missingEnv.join(", ")}. ` +
        "Favorites sign-in will be unavailable until configured.",
    );
  }

  services = {
    enabled: false,
    app: null,
    auth: null,
    db: null,
    googleProvider: null,
    missingEnv,
  };
} else {
  const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY as string,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID as string,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string | undefined,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID as string | undefined,
    appId: import.meta.env.VITE_FIREBASE_APP_ID as string,
  };

  const app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);

  services = {
    enabled: true,
    app,
    auth: getAuth(app),
    db: getFirestore(app),
    googleProvider: new GoogleAuthProvider(),
    missingEnv: [],
  };
}

export const firebaseServices = services;
