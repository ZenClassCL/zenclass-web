import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDjZD-vAPkCO3GdruvpCeLPJg22RsBXyqs",
  authDomain: "zenclass-3a873.firebaseapp.com",
  projectId: "zenclass-3a873",
  storageBucket: "zenclass-3a873.firebasestorage.app",
  messagingSenderId: "145850062638",
  appId: "1:145850062638:web:dfdbc05ccb4b9a8a408cbf"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
// Mantén tu inicialización de Firestore tal cual la tenías
export const db = getFirestore(app, "ai-studio-zenclass-9ea3feb8-4e41-444f-8d6a-f9b1b26aa2b6");