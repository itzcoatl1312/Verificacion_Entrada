import {
  collection,
  getDocs,
  doc,
  serverTimestamp,
  runTransaction,
} from "firebase/firestore";
import { db } from "../firebase";

function obtenerBoletosRef() {
  if (!db) throw new Error("Firebase no está configurado.");
  return collection(db, "boletos");
}

function crearToken() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export async function cargarBoletosUsuario(usuarioId) {
  const snapshot = await getDocs(obtenerBoletosRef());
  return snapshot.docs
    .map((documento) => ({ id: documento.id, ...documento.data() }))
    .filter((boleto) => boleto.usuarioId === usuarioId);
}

export async function crearBoleto({ evento, usuarioId }) {
  if (!db) throw new Error("Firebase no está configurado.");
  if (!usuarioId) throw new Error("Debes indicar el nombre del visitante.");

  return runTransaction(db, async (transaction) => {
    const eventoRef = doc(db, "eventos", evento.id);
    const eventoSnap = await transaction.get(eventoRef);
    if (!eventoSnap.exists()) throw new Error("El evento ya no existe.");

    const datosEvento = eventoSnap.data();
    if (datosEvento.estado === "cancelado") throw new Error("El evento fue cancelado.");

    if (datosEvento.capacidadLimitada) {
      const boletosSnapshot = await getDocs(obtenerBoletosRef());
      const emitidos = boletosSnapshot.docs.filter((documento) =>
        documento.data().eventoId === evento.id
      ).length;
      if (emitidos >= Number(datosEvento.capacidad)) {
        throw new Error("El evento ya alcanzó su capacidad.");
      }
    }

    const boletoRef = doc(collection(db, "boletos"));
    const token = crearToken();
    transaction.set(boletoRef, {
      eventoId: evento.id,
      eventoNombre: datosEvento.nombre,
      usuarioId,
      token,
      estado: "vigente",
      tipoUso: "unico",
      creadoEn: serverTimestamp(),
    });
    return { id: boletoRef.id, eventoId: evento.id, eventoNombre: datosEvento.nombre, usuarioId, token, estado: "vigente" };
  });
}
