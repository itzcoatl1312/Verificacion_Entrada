import {
  addDoc,
  collection,
  doc,
  getDocs,
  query,
  runTransaction,
  serverTimestamp,
  where,
  writeBatch,
} from "firebase/firestore";
import { db } from "../firebase";
import { puedeTransicionarEvento } from "../logic/evento";

function obtenerEventosRef() {
  if (!db) {
    throw new Error("Firebase no está configurado. Revisa las variables VITE_FIREBASE_*.");
  }
  return collection(db, "eventos");
}

export async function guardarEvento(evento) {
  if (!evento.creadoPor) throw new Error("No se pudo identificar al administrador que creó el evento.");
  const documento = await addDoc(obtenerEventosRef(), {
    ...evento,
    estado: evento.estado || "borrador",
    boletosEmitidos: 0,
    creadoEn: serverTimestamp(),
  });
  return documento.id;
}

export async function cargarEvento({ incluirPrivados = false } = {}) {
  const eventosRef = obtenerEventosRef();
  const consulta = incluirPrivados
    ? eventosRef
    : query(eventosRef, where("estado", "in", ["publicado", "activo", "finalizado"]));
  const snapshot = await getDocs(consulta);
  return snapshot.docs.map((documento) => ({
    id: documento.id,
    ...documento.data(),
  }));
}

async function cambiarEstado(id, estadoDestino) {
  if (!db) {
    throw new Error("Firebase no está configurado. Revisa las variables VITE_FIREBASE_*.");
  }
  const eventoRef = doc(db, "eventos", id);
  await runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(eventoRef);
    if (!snapshot.exists()) throw new Error("El evento ya no existe.");
    if (!puedeTransicionarEvento(snapshot.data().estado, estadoDestino)) {
      throw new Error(`No se puede cambiar el evento de "${snapshot.data().estado}" a "${estadoDestino}".`);
    }
    transaction.update(eventoRef, { estado: estadoDestino });
  });
}

export async function publicarEvento(id) {
  await cambiarEstado(id, "publicado");
}

export async function activarEvento(id) {
  await cambiarEstado(id, "activo");
}

export async function finalizarEvento(id) {
  await cambiarEstado(id, "finalizado");
}

export async function cancelarEvento(id) {
  if (!db) {
    throw new Error("Firebase no está configurado. Revisa las variables VITE_FIREBASE_*.");
  }
  const eventoRef = doc(db, "eventos", id);
  await runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(eventoRef);
    if (!snapshot.exists()) throw new Error("El evento ya no existe.");
    if (snapshot.data().estado !== "cancelado") {
      if (!puedeTransicionarEvento(snapshot.data().estado, "cancelado")) {
        throw new Error(`No se puede cancelar un evento en estado "${snapshot.data().estado}".`);
      }
      transaction.update(eventoRef, { estado: "cancelado" });
    }
  });

  const boletosActivos = await getDocs(query(
    collection(db, "boletos"),
    where("eventoId", "==", id),
    where("estado", "==", "vigente"),
  ));
  const documentos = boletosActivos.docs;
  for (let inicio = 0; inicio < documentos.length; inicio += 500) {
    const batch = writeBatch(db);
    documentos.slice(inicio, inicio + 500).forEach((boleto) => {
      batch.update(boleto.ref, { estado: "cancelado" });
    });
    await batch.commit();
  }
}
