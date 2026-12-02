// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
//import { getStorage } from "firebase/storage";
// La configuración se obtiene de las variables definidas en el archivo .env.
const firebaseConfig = {
  apiKey: "AIzaSyBOa-8H7h_JxvHRFUJ2arSZmzDDVooPpdY",
  authDomain: "verificacion-entrada-525f4.firebaseapp.com",
  projectId: "verificacion-entrada-525f4",
  storageBucket: "verificacion-entrada-525f4.firebasestorage.app",
  messagingSenderId: "970947763959",
  appId: "1:970947763959:web:f1bce11c03ca9ae102bdf2"
};

export const firebaseReady = Object.values(firebaseConfig).every(Boolean);
const app = firebaseReady ? initializeApp(firebaseConfig) : null;
export const auth = app ? getAuth(app) : null;
export const db = app ? getFirestore(app) : null;
//export const storage = app ? getStorage(app) : null;
