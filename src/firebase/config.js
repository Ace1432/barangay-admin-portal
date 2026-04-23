import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// TODO: Replace with your actual Firebase project config
// Go to Firebase Console → Project Settings → Your Apps → Config
const firebaseConfig = {
  apiKey: "AIzaSyByMMBuc19fzs_x23TueRPRtQyE6hPFZqM",
  authDomain: "barangay-admin-portal.firebaseapp.com",
  projectId: "barangay-admin-portal",
  storageBucket: "barangay-admin-portal.firebasestorage.app",
  messagingSenderId: "595801799237",
  appId: "1:595801799237:web:38c138ade1c26e512bc12c",
  measurementId: "G-KZDTDPR43B"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Firebase Auth — used for admin login
export const auth = getAuth(app);

// Firebase Firestore — used for resident database
export const db = getFirestore(app);

// NOTE: Firebase Storage has been replaced by Cloudinary.
// See src/cloudinary/config.js for image upload configuration.

export default app;
