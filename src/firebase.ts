import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBk3RhwyRhvSgUYd7ZfLPBVaOnOpjO5iCE",
  authDomain: "habitflow-track.firebaseapp.com",
  projectId: "habitflow-track",
  storageBucket: "habitflow-track.firebasestorage.app",
  messagingSenderId: "189033412722",
  appId: "1:189033412722:web:3470154390e969f4f3eaeb",
  measurementId: "G-LTZ41MCZ40"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

