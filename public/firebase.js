import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.0.1/firebase-app.js';
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, setPersistence, browserLocalPersistence, signOut } from 'https://www.gstatic.com/firebasejs/11.0.1/firebase-auth.js';
import { getFirestore } from 'https://www.gstatic.com/firebasejs/11.0.1/firebase-firestore.js';

let app;
export let auth;
export let db;

export function initFirebase() {
  if (app) return app;
  const firebaseConfig = window.FLUX_FIREBASE_CONFIG || {
    apiKey: "AIzaSyDBpGcV8-Jw9CWh6Pzl3yWv7cjbBNtBouk",
    authDomain: "flux-id-dc6b6.firebaseapp.com",
    databaseURL: "https://flux-id-dc6b6-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "flux-id-dc6b6",
    storageBucket: "flux-id-dc6b6.firebasestorage.app",
    messagingSenderId: "638975524019",
    appId: "1:638975524019:web:73b199103d62f6cc1c04c6",
    measurementId: "G-N95484Y4J2"
  };
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  // Persist session across reloads
  setPersistence(auth, browserLocalPersistence).catch(() => {});
  db = getFirestore(app);
  return app;
}

export async function signInWithGoogle() {
  const provider = new GoogleAuthProvider();
  try {
    await signInWithPopup(auth, provider);
  } catch (err) {
    // Fallback for environments where popups are blocked/COOP warnings appear
    await signInWithRedirect(auth, provider);
  }
}

export async function signOutNow() {
  await signOut(auth);
}


