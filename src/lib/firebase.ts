import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getAnalytics, isSupported } from 'firebase/analytics';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyACR8aY3egoVgqjrpFHyEiG4EW_vaS14pg",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "prompts-war-91841.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "prompts-war-91841",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "prompts-war-91841.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "85697075157",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:85697075157:web:38060722660fb10d364f5c",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-GG2TYZ5NWK",
};

// Initialize Firebase safely
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);

// Initialize Analytics asynchronously if supported in current browser environment
export let analytics: ReturnType<typeof getAnalytics> | null = null;
if (typeof window !== 'undefined') {
  isSupported().then((supported) => {
    if (supported) {
      analytics = getAnalytics(app);
    }
  }).catch(() => {});
}

export default app;
