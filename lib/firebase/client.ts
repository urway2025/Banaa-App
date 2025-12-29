
import { initializeApp, getApps, getApp } from 'firebase/app';
import { initializeFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

/**
 * Step 1 — Firebase Setup
 * Initialization of the Firebase SDK for the Bana'a 360 platform.
 */
const firebaseConfig = {
  apiKey: "AIzaSyB28c_jXhaUUX7gPmmL5sMn2kRcUCMbUTU",
  authDomain: "banaaplatform.firebaseapp.com",
  projectId: "banaaplatform",
  storageBucket: "banaaplatform.firebasestorage.app",
  messagingSenderId: "453446556222",
  appId: "1:453446556222:web:0f15567e768d98415a4f6f",
  measurementId: "G-9T9VYPD8QT"
};

// Singleton pattern to ensure only one instance of Firebase is initialized
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Use initializeFirestore with experimentalForceLongPolling to fix "Could not reach Cloud Firestore backend"
// errors which often happen when WebSockets are blocked or unstable in the network/environment.
const db = initializeFirestore(app, {
  experimentalForceLongPolling: true,
});

const auth = getAuth(app);

export { db, auth };
