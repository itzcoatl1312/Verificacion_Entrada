import { collection, getDocs, query, where } from "firebase/firestore";
import { httpsCallable } from "firebase/functions";
import { db, firebaseReady, functions } from "../firebase";

export async function cargarBoletosUsuario(uid) {
  if (!firebaseReady || !db) throw new Error("Firebase no está configurado.");
  if (!uid) throw new Error("No se pudo identificar al visitante.");

  const consulta = query(collection(db, "boletos"), where("usuarioId", "==", uid));
  const snapshot = await getDocs(consulta);
  return snapshot.docs.map((documento) => ({
    id: documento.id,
    ...documento.data(),
  }));
}

export async function crearBoleto({ evento }) {
  if (!firebaseReady || !functions) throw new Error("Firebase Functions no está configurado.");
  if (!evento?.id) throw new Error("Debes seleccionar un evento válido.");

  const reservar = httpsCallable(functions, "reservarBoleto");
  const respuesta = await reservar({ eventoId: evento.id });
  return respuesta.data;
}
