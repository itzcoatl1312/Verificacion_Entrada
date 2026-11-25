import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  runTransaction,
  where,
} from "firebase/firestore";
import { db } from "../firebase";
import { evaluarValidacion } from "../logic/validacion";

export async function validarCodigo(token, validadorId, eventoIdEsperado) {
  if (!db) throw new Error("Firebase no está configurado.");
  const codigo = token?.trim();
  if (!codigo) throw new Error("Ingresa o escanea un código QR.");
  if (!validadorId) throw new Error("No se pudo identificar al validador.");
  if (!eventoIdEsperado) throw new Error("Selecciona el evento que estás validando.");

  const encontrados = await getDocs(query(
    collection(db, "boletos"),
    where("token", "==", codigo),
    limit(1),
  ));
  const encontrado = encontrados.docs[0];

  return runTransaction(db, async (transaction) => {
    if (!encontrado) {
      const registroRef = doc(collection(db, "validaciones"));
      transaction.set(registroRef, {
        idBoleto: null,
        eventoId: eventoIdEsperado,
        eventoEsperadoId: eventoIdEsperado,
        validadorId,
        fechaHora: serverTimestamp(),
        resultado: "rechazado",
        motivo: "Código no reconocido",
      });
      return { autorizado: false, motivo: "Código no reconocido" };
    }

    const boletoRef = doc(db, "boletos", encontrado.id);
    const boletoSnap = await transaction.get(boletoRef);
    if (!boletoSnap.exists()) {
      const registroRef = doc(collection(db, "validaciones"));
      transaction.set(registroRef, {
        idBoleto: null,
        eventoId: eventoIdEsperado,
        eventoEsperadoId: eventoIdEsperado,
        validadorId,
        fechaHora: serverTimestamp(),
        resultado: "rechazado",
        motivo: "Código no reconocido",
      });
      return { autorizado: false, motivo: "Código no reconocido" };
    }

    const boleto = boletoSnap.data();
    const eventoRef = doc(db, "eventos", boleto.eventoId);
    const eventoSnap = await transaction.get(eventoRef);
    const evento = eventoSnap.exists() ? eventoSnap.data() : null;
    const motivo = evaluarValidacion({ boleto, evento, eventoIdEsperado });
    const autorizado = !motivo;
    if (autorizado) {
      transaction.update(boletoRef, {
        estado: "utilizado",
        utilizadoEn: serverTimestamp(),
      });
    }

    const registroRef = doc(collection(db, "validaciones"));
    transaction.set(registroRef, {
      idBoleto: encontrado.id,
      eventoId: boleto.eventoId,
      eventoEsperadoId: eventoIdEsperado,
      eventoNombre: boleto.eventoNombre,
      usuarioId: boleto.usuarioId,
      validadorId,
      fechaHora: serverTimestamp(),
      resultado: autorizado ? "autorizado" : "rechazado",
      motivo,
    });

    return { autorizado, motivo, boleto: { id: encontrado.id, ...boleto } };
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
