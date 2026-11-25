import { randomUUID } from "node:crypto";
import { initializeApp } from "firebase-admin/app";
import { FieldValue, getFirestore } from "firebase-admin/firestore";
import { HttpsError, onCall } from "firebase-functions/v2/https";

initializeApp();
const db = getFirestore();

export const reservarBoleto = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "Inicia sesión para reservar un boleto.");
  }

  const uid = request.auth.uid;
  const eventoId = request.data?.eventoId;
  if (typeof eventoId !== "string" || !eventoId.trim()) {
    throw new HttpsError("invalid-argument", "Selecciona un evento válido.");
  }

  const perfilRef = db.collection("usuarios").doc(uid);
  const eventoRef = db.collection("eventos").doc(eventoId);
  const boletosRef = db.collection("boletos");
  const boletoRef = boletosRef.doc();
  const token = randomUUID();
  const duplicadoQuery = boletosRef
    .where("eventoId", "==", eventoId)
    .where("usuarioId", "==", uid)
    .limit(1);

  return db.runTransaction(async (transaction) => {
    const [perfilSnap, eventoSnap, duplicados] = await Promise.all([
      transaction.get(perfilRef),
      transaction.get(eventoRef),
      transaction.get(duplicadoQuery),
    ]);

    if (!perfilSnap.exists
      || perfilSnap.data().estado !== true
      || perfilSnap.data().rol !== "visitante") {
      throw new HttpsError("permission-denied", "Solo una cuenta visitante activa puede reservar.");
    }
    if (!eventoSnap.exists) {
      throw new HttpsError("not-found", "El evento ya no existe.");
    }
    if (duplicados.size > 0) {
      throw new HttpsError("already-exists", "Ya tienes un boleto para este evento.");
    }

    const evento = eventoSnap.data();
    if (!["publicado", "activo"].includes(evento.estado)) {
      throw new HttpsError("failed-precondition", "El evento no está disponible para reservar.");
    }

    if (evento.boletosEmitidos === undefined) {
      throw new HttpsError(
        "failed-precondition",
        "Inicializa boletosEmitidos en Firebase Console antes de aceptar reservas para este evento.",
      );
    }
    const emitidos = evento.boletosEmitidos;
    if (!Number.isSafeInteger(emitidos) || emitidos < 0) {
      throw new HttpsError("failed-precondition", "El contador de boletos del evento no es válido.");
    }
    if (evento.capacidadLimitada) {
      if (!Number.isSafeInteger(evento.capacidad) || evento.capacidad < 1) {
        throw new HttpsError("failed-precondition", "La capacidad del evento no es válida.");
      }
      if (emitidos >= evento.capacidad) {
        throw new HttpsError("resource-exhausted", "El evento ya alcanzó su capacidad.");
      }
    }

    transaction.update(eventoRef, { boletosEmitidos: emitidos + 1 });
    transaction.create(boletoRef, {
      eventoId,
      eventoNombre: evento.nombre,
      usuarioId: uid,
      token,
      estado: "vigente",
      tipoUso: "unico",
      creadoEn: FieldValue.serverTimestamp(),
    });

    return {
      id: boletoRef.id,
      eventoId,
      eventoNombre: evento.nombre,
      usuarioId: uid,
      token,
      estado: "vigente",
    };
  });
});
