import {
  collection,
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

export function escucharBoletoUsuario(boletoId, alCambiar, alError) {
  if (!boletoId) throw new Error("El boleto no tiene un identificador válido.");
  if (!db) throw new Error("Firebase no está configurado.");
  return onSnapshot(
    doc(obtenerBoletosRef(), boletoId),
    (snapshot) =>
      alCambiar(
        snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null,
      ),
    alError,
  );
}

export function escucharReservasUsuario(usuarioId, alCambiar, alError) {
  if (!db) throw new Error("Firebase no está configurado.");
  if (!usuarioId) throw new Error("Inicia sesión para consultar tus reservas.");
  const consulta = query(
    collection(db, "reservas"),
    where("usuarioId", "==", usuarioId),
  );
  return onSnapshot(
    consulta,
    (snapshot) => alCambiar(snapshot.docs.map((documento) => documento.data())),
    alError,
  );
}

export async function crearBoleto({ evento, usuarioId }) {
  if (!db) throw new Error("Firebase no está configurado.");
  if (!usuarioId) throw new Error("Inicia sesión para reservar un boleto.");

  return runTransaction(db, async (transaction) => {
    const eventoRef = doc(db, "eventos", evento.id);
    const reservaRef = doc(db, "reservas", `${evento.id}_${usuarioId}`);
    const eventoSnap = await transaction.get(eventoRef);
    if (!eventoSnap.exists()) throw new Error("El evento ya no existe.");

    const reservaSnap = await transaction.get(reservaRef);
    if (reservaSnap.exists()) {
      throw new Error("Ya reservaste un boleto para este evento.");
    }

    const datosEvento = eventoSnap.data();
    if (!["activo", "publicado"].includes(datosEvento.estado)) {
      throw new Error("El evento no está disponible para reservar.");
    }

    const boletosEmitidos = datosEvento.boletosEmitidos;
    if (!Number.isInteger(boletosEmitidos) || boletosEmitidos < 0) {
      throw new Error(
        "El control de boletos de este evento no está inicializado. Contacta al administrador.",
      );
    }

    const capacidadDefinida =
      datosEvento.capacidadLimitada === true ||
      (datosEvento.capacidad !== null && datosEvento.capacidad !== undefined);
    if (capacidadDefinida) {
      const capacidad = Number(datosEvento.capacidad);
      if (!Number.isInteger(capacidad) || capacidad < 1) {
        throw new Error("La capacidad configurada para el evento no es válida.");
      }
      if (boletosEmitidos >= capacidad) {
        throw new Error("El evento ya alcanzó su capacidad.");
      }
    }

    const boletoRef = doc(collection(db, "boletos"));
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
