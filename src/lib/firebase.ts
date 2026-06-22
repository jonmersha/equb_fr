import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';

const firebaseConfig = {
  projectId: "amarach-sacco",
  appId: "1:303115108409:web:eed5ae4f982673f89d0de8",
  apiKey: "AIzaSyB92uTxNVB12vylB6nLD3hIdFHqgNmL7a8",
  authDomain: "amarach-sacco.firebaseapp.com",
  storageBucket: "amarach-sacco.firebasestorage.app",
  messagingSenderId: "303115108409",
  measurementId: ""
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const signInWithGoogle = () => signInWithPopup(auth, googleProvider);
export const logout = () => signOut(auth);
