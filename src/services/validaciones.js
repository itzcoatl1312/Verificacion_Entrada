import {
  collection,
  doc,
  getDocs,
  serverTimestamp,
  runTransaction,
} from "firebase/firestore";
import { db } from "../firebase";

export async function validarCodigo(token, personalId = "personal-demo") {
  if (!db) throw new Error("Firebase no está configurado.");
  const codigo = token?.trim();
  if (!codigo) throw new Error("Ingresa o escanea un código QR.");

  return runTransaction(db, async (transaction) => {
    const snapshot = await getDocs(collection(db, "boletos"));
    const encontrado = snapshot.docs.find((documento) => documento.data().token === codigo);

    if (!encontrado) {
      const registroRef = doc(collection(db, "validaciones"));
      transaction.set(registroRef, {
        idBoleto: null,
        personalId,
        fechaHora: serverTimestamp(),
        resultado: "rechazado",
        motivo: "Código no reconocido",
      });
      return { autorizado: false, motivo: "Código no reconocido" };
    }

    const boletoRef = encontrado.ref;
    const boleto = encontrado.data();
    let motivo = null;

    if (boleto.estado === "utilizado") motivo = "Código utilizado";
    if (boleto.estado === "cancelado") motivo = "Boleto cancelado";

    const eventoRef = doc(db, "eventos", boleto.eventoId);
    const eventoSnap = await transaction.get(eventoRef);
    if (!eventoSnap.exists()) motivo = "Evento no encontrado";
    if (eventoSnap.exists()) {
      const estadoEvento = eventoSnap.data().estado;
      if (estadoEvento === "cancelado") motivo = "Evento cancelado";
      if (estadoEvento === "finalizado") motivo = "Evento finalizado";
      if (estadoEvento !== "activo") motivo = "El evento no está activo";
    }

    const resultado = motivo ? "rechazado" : "autorizado";
    if (!motivo) transaction.update(boletoRef, { estado: "utilizado", utilizadoEn: serverTimestamp() });

    const registroRef = doc(collection(db, "validaciones"));
    transaction.set(registroRef, {
      idBoleto: encontrado.id,
      eventoId: boleto.eventoId,
      eventoNombre: boleto.eventoNombre,
      usuarioId: boleto.usuarioId,
      personalId,
      fechaHora: serverTimestamp(),
      resultado,
      motivo,
    });

    return { autorizado: !motivo, motivo, boleto: { id: encontrado.id, ...boleto } };
  });
}

export async function cargarValidaciones() {
  if (!db) throw new Error("Firebase no está configurado.");
  const snapshot = await getDocs(collection(db, "validaciones"));
  return snapshot.docs
    .map((documento) => ({ id: documento.id, ...documento.data() }))
    .sort((a, b) => {
      const fechaA = a.fechaHora?.seconds || 0;
      const fechaB = b.fechaHora?.seconds || 0;
      return fechaB - fechaA;
    });
}
