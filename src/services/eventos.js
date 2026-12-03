import {
  addDoc,
  collection,
  doc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "../firebase";

function obtenerEventosRef() {
  if (!db) {
    throw new Error("Firebase no está configurado. Revisa las variables VITE_FIREBASE_*.");
  }
  return collection(db, "eventos");
}

export async function guardarEvento(evento) {
  const documento = await addDoc(obtenerEventosRef(), {
    ...evento,
    boletosEmitidos: 0,
    estado: evento.estado || "activo",
    creadoEn: serverTimestamp(),
  });
  return documento.id;
}

export async function actualizarEvento(id, evento) {
  if (!db) {
    throw new Error("Firebase no está configurado. Revisa las variables VITE_FIREBASE_*.");
  }
  await updateDoc(doc(db, "eventos", id), {
    ...evento,
    actualizadoEn: serverTimestamp(),
  });
}

export async function cargarEvento() {
  const snapshot = await getDocs(obtenerEventosRef());
  return snapshot.docs.map((documento) => ({
    id: documento.id,
    ...documento.data(),
  }));
}

export async function cargarEventosDisponibles() {
  const consulta = query(
    obtenerEventosRef(),
    where("estado", "in", ["activo", "publicado"]),
  );
  const snapshot = await getDocs(consulta);
  return snapshot.docs.map((documento) => ({
    id: documento.id,
    ...documento.data(),
  }));
}

export function escucharEventosPublicos(alCambiar, alError) {
  const consulta = query(
    obtenerEventosRef(),
    where("estado", "in", ["activo", "publicado", "finalizado", "cancelado"]),
  );
  return onSnapshot(
    consulta,
    (snapshot) => alCambiar(snapshot.docs.map((documento) => ({
      id: documento.id,
      ...documento.data(),
    }))),
    alError,
  );
}

export async function cancelarEvento(id) {
  if (!db) {
    throw new Error("Firebase no está configurado. Revisa las variables VITE_FIREBASE_*.");
  }
  await updateDoc(doc(db, "eventos", id), { estado: "cancelado" });
}

export async function activarEvento(id) {
  if (!db) throw new Error("Firebase no está configurado. Revisa las variables VITE_FIREBASE_*.");
  await updateDoc(doc(db, "eventos", id), { estado: "activo" });
}

export async function finalizarEvento(id) {
  if (!db) throw new Error("Firebase no está configurado. Revisa las variables VITE_FIREBASE_*.");
  await updateDoc(doc(db, "eventos", id), { estado: "finalizado" });
}
