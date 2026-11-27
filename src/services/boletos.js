import {
  collection,
  getDocs,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  runTransaction,
  where,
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
  if (!usuarioId) throw new Error("Inicia sesión para consultar tus boletos.");
  const consulta = query(obtenerBoletosRef(), where("usuarioId", "==", usuarioId));
  const snapshot = await getDocs(consulta);
  return snapshot.docs.map((documento) => ({
    id: documento.id,
    ...documento.data(),
  }));
}

export function escucharBoletosUsuario(usuarioId, alCambiar, alError) {
  if (!usuarioId) throw new Error("Inicia sesión para consultar tus boletos.");
  const consulta = query(obtenerBoletosRef(), where("usuarioId", "==", usuarioId));
  return onSnapshot(
    consulta,
    (snapshot) => alCambiar(snapshot.docs.map((documento) => ({
      id: documento.id,
      ...documento.data(),
    }))),
    alError,
  );
}

export async function crearBoleto({ evento, usuarioId }) {
  if (!db) throw new Error("Firebase no está configurado.");
  if (!usuarioId) throw new Error("Inicia sesión para reservar un boleto.");

  return runTransaction(db, async (transaction) => {
    const eventoRef = doc(db, "eventos", evento.id);
    const eventoSnap = await transaction.get(eventoRef);
    if (!eventoSnap.exists()) throw new Error("El evento ya no existe.");

    const datosEvento = eventoSnap.data();
    if (!["activo", "publicado"].includes(datosEvento.estado)) {
      throw new Error("El evento no está disponible para reservar.");
    }

    const boletosEmitidos = Number(datosEvento.boletosEmitidos || 0);
    if (datosEvento.capacidadLimitada) {
      if (boletosEmitidos >= Number(datosEvento.capacidad)) {
        throw new Error("El evento ya alcanzó su capacidad.");
      }
    }

    const boletoRef = doc(collection(db, "boletos"));
    const reservaRef = doc(db, "reservas", `${evento.id}_${usuarioId}`);
    const token = crearToken();
    const nuevoConteo = boletosEmitidos + 1;

    transaction.update(eventoRef, {
      boletosEmitidos: nuevoConteo,
      ultimaReservaId: boletoRef.id,
    });
    transaction.set(boletoRef, {
      eventoId: evento.id,
      eventoNombre: datosEvento.nombre,
      usuarioId,
      token,
      estado: "vigente",
      tipoUso: "unico",
      creadoEn: serverTimestamp(),
    });
    transaction.set(reservaRef, {
      eventoId: evento.id,
      usuarioId,
      boletoId: boletoRef.id,
      creadoEn: serverTimestamp(),
    });
    return { id: boletoRef.id, eventoId: evento.id, eventoNombre: datosEvento.nombre, usuarioId, token, estado: "vigente" };
  });
}
