import {
  collection,
  doc,
  getDocs,
  query,
  serverTimestamp,
  runTransaction,
  where,
} from "firebase/firestore";
import { auth, db } from "../firebase";

export async function validarCodigo(token) {
  if (!db) throw new Error("Firebase no está configurado.");

  const usuarioActual = auth?.currentUser;
  if (!usuarioActual) {
    throw new Error("Debes iniciar sesión como validador para verificar códigos.");
  }

  const codigo = token?.trim();
  if (!codigo) throw new Error("Ingresa o escanea un código QR.");

  const boletosQuery = query(collection(db, "boletos"), where("token", "==", codigo));
  const consultaInicial = await getDocs(boletosQuery);
  const candidato = consultaInicial.docs[0];

  return runTransaction(db, async (transaction) => {
    const validadorId = usuarioActual.uid;

    if (!candidato) {
      const registroRef = doc(collection(db, "validaciones"));
      transaction.set(registroRef, {
        idBoleto: null,
        eventoId: null,
        eventoNombre: null,
        usuarioId: null,
        validadorId,
        fechaHora: serverTimestamp(),
        resultado: "rechazado",
        motivo: "Código no reconocido",
      });
      return { autorizado: false, motivo: "Código no reconocido" };
    }

    const boletoRef = candidato.ref;
    const boletoSnap = await transaction.get(boletoRef);

    if (!boletoSnap.exists()) {
      const registroRef = doc(collection(db, "validaciones"));
      transaction.set(registroRef, {
        idBoleto: null,
        eventoId: null,
        eventoNombre: null,
        usuarioId: null,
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

    let motivo = null;

    if (boleto.estado === "utilizado") {
      motivo = "Código utilizado";
    } else if (boleto.estado === "cancelado") {
      motivo = "Boleto cancelado";
    } else if (boleto.estado && boleto.estado !== "vigente") {
      motivo = "Estado de boleto no válido";
    } else if (!eventoSnap.exists()) {
      motivo = "Evento no encontrado";
    } else {
      const estadoEvento = eventoSnap.data()?.estado?.trim().toLowerCase();
      if (estadoEvento === "cancelado") {
        motivo = "Evento cancelado";
      } else if (estadoEvento === "finalizado") {
        motivo = "Evento finalizado";
      } else if (!["activo", "publicado"].includes(estadoEvento)) {
        motivo = "El evento no está activo";
      }
    }

    const resultado = motivo ? "rechazado" : "autorizado";

    if (!motivo) {
      transaction.update(boletoRef, {
        estado: "utilizado",
        utilizadoEn: serverTimestamp(),
      });
    }

    const registroRef = doc(collection(db, "validaciones"));
    transaction.set(registroRef, {
      idBoleto: boletoSnap.id,
      eventoId: boleto.eventoId ?? null,
      eventoNombre: boleto.eventoNombre ?? null,
      usuarioId: boleto.usuarioId ?? null,
      validadorId,
      fechaHora: serverTimestamp(),
      resultado,
      motivo,
    });

    return {
      autorizado: !motivo,
      motivo,
      boleto: { id: boletoSnap.id, ...boleto },
    };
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