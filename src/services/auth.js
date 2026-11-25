import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, db, firebaseReady } from "../firebase";

function requerirFirebase() {
  if (!firebaseReady || !auth || !db) {
    throw new Error("Firebase no está configurado. Revisa las variables VITE_FIREBASE_*.");
  }
}

export async function iniciarSesion(email, password) {
  requerirFirebase();
  const credencial = await signInWithEmailAndPassword(auth, email, password);
  return credencial.user;
}

export async function registrarVisitante({ nombre, email, password }) {
  requerirFirebase();
  if (!nombre.trim()) throw new Error("Escribe tu nombre para crear la cuenta.");

  const credencial = await createUserWithEmailAndPassword(auth, email, password);
  await setDoc(doc(db, "usuarios", credencial.user.uid), {
    nombre: nombre.trim(),
    correo: credencial.user.email || email.trim(),
    rol: "visitante",
    estado: true,
    creadoEn: serverTimestamp(),
  });
  return credencial.user;
}

export async function cerrarSesion() {
  requerirFirebase();
  await signOut(auth);
}
