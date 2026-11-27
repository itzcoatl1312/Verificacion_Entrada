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

export async function validarCodigo(token, eventoEsperado) {
  if (!db) throw new Error("Firebase no está configurado.");

  const usuarioActual = auth?.currentUser;
  if (!usuarioActual) {
    throw new Error("Debes iniciar sesión como validador para verificar códigos.");
  }

  if (!eventoEsperado?.id) {
    throw new Error("Selecciona el evento al que se dará acceso.");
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
        eventoId: eventoEsperado.id,
        eventoNombre: eventoEsperado.nombre || null,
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
        eventoId: eventoEsperado.id,
        eventoNombre: eventoEsperado.nombre || null,
        usuarioId: null,
        validadorId,
        fechaHora: serverTimestamp(),
        resultado: "rechazado",
        motivo: "Código no reconocido",
      });
      return { autorizado: false, motivo: "Código no reconocido" };
    }

    const boleto = boletoSnap.data();
    let motivo = null;

    if (boleto.estado === "utilizado") {
      motivo = "Código utilizado";
    } else if (boleto.estado === "cancelado") {
      motivo = "Boleto cancelado";
    } else if (boleto.estado && boleto.estado !== "vigente") {
      motivo = "Estado de boleto no válido";
    } else if (boleto.eventoId !== eventoEsperado.id) {
      motivo = "El boleto no pertenece al evento seleccionado.";
    } else {
      const eventoRef = doc(db, "eventos", eventoEsperado.id);
      const eventoSnap = await transaction.get(eventoRef);

      if (!eventoSnap.exists()) {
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
      eventoId: eventoEsperado.id ?? boleto.eventoId ?? null,
      eventoNombre: eventoEsperado.nombre ?? boleto.eventoNombre ?? null,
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