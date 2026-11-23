import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, db } from "../firebase";

function requerirFirebase() {
  if (!auth || !db) throw new Error("Firebase no está configurado. Revisa las variables VITE_FIREBASE_*.");
}

export async function registrarVisitante({ email, password, nombre }) {
  requerirFirebase();
  if (!nombre?.trim()) throw new Error("El nombre es obligatorio.");
  const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
  await setDoc(doc(db, "usuarios", credential.user.uid), {
    nombre: nombre.trim(),
    correo: credential.user.email,
    rol: "visitante",
    estado: true,
    creadoEn: serverTimestamp(),
  });
  return credential.user;
}

export async function iniciarSesion(email, password) {
  requerirFirebase();
  const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
  return credential.user;
}

export async function cerrarSesion() {
  requerirFirebase();
  await signOut(auth);
}

export function mensajeErrorAuth(error) {
  const mensajes = {
    "auth/invalid-email": "El correo no tiene un formato válido.",
    "auth/invalid-credential": "El correo o la contraseña son incorrectos.",
    "auth/email-already-in-use": "Ya existe una cuenta con ese correo.",
    "auth/weak-password": "La contraseña debe tener al menos 6 caracteres.",
    "auth/too-many-requests": "Se hicieron demasiados intentos. Espera un momento e inténtalo de nuevo.",
    "auth/network-request-failed": "No se pudo conectar. Revisa tu conexión a internet.",
    "auth/operation-not-allowed": "El inicio de sesión por correo está deshabilitado en Firebase.",
    "auth/invalid-api-key": "La configuración de Firebase no es válida.",
    "permission-denied": "No tienes permisos para consultar o modificar estos datos.",
  };
  return mensajes[error?.code] || error?.message || "No fue posible completar la operación.";
}
