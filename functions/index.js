const { initializeApp } = require("firebase-admin/app");
const { FieldValue, getFirestore } = require("firebase-admin/firestore");
const { logger } = require("firebase-functions");
const { onSchedule } = require("firebase-functions/v2/scheduler");

initializeApp();

const db = getFirestore();
const ZONA_EVENTOS = "America/Mexico_City";

function obtenerFechaHoraLocal(fecha) {
  const partes = new Intl.DateTimeFormat("en-US", {
    timeZone: ZONA_EVENTOS,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  })
    .formatToParts(fecha)
    .reduce((resultado, parte) => {
      if (parte.type !== "literal") resultado[parte.type] = parte.value;
      return resultado;
    }, {});

  return `${partes.year}-${partes.month}-${partes.day}T${partes.hour}:${partes.minute}`;
}

function inicioEventoAlcanzado(evento, fechaHoraActual) {
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(evento.fecha || "") ||
    !/^\d{2}:\d{2}$/.test(evento.horaInicio || "")
  ) {
    return false;
  }

  return `${evento.fecha}T${evento.horaInicio}` <= fechaHoraActual;
}

exports.activarEventosProgramados = onSchedule(
  {
    schedule: "every 1 minutes",
    timeZone: ZONA_EVENTOS,
    region: "us-central1",
  },
  async () => {
    const fechaHoraActual = obtenerFechaHoraLocal(new Date());
    const eventosPublicados = await db
      .collection("eventos")
      .where("estado", "==", "publicado")
      .get();

    let activados = 0;
    for (const eventoDocumento of eventosPublicados.docs) {
      if (!inicioEventoAlcanzado(eventoDocumento.data(), fechaHoraActual)) continue;

      const seActivo = await db.runTransaction(async (transaccion) => {
        const eventoActual = await transaccion.get(eventoDocumento.ref);
        if (
          !eventoActual.exists ||
          eventoActual.get("estado") !== "publicado" ||
          !inicioEventoAlcanzado(eventoActual.data(), fechaHoraActual)
        ) {
          return false;
        }

        transaccion.update(eventoDocumento.ref, {
          estado: "activo",
          activadoEn: FieldValue.serverTimestamp(),
        });
        return true;
      });

      if (seActivo) activados += 1;
    }

    if (activados > 0) {
      logger.info("Eventos activados por horario", { cantidad: activados });
    }
  },
);
