import { obtenerAccionesEvento } from "../logic/evento";

function fechaLegible(fecha) {
  if (!fecha) return "Fecha por confirmar";

  const [anio, mes, dia] = fecha.split("-");
  return new Date(Number(anio), Number(mes) - 1, Number(dia)).toLocaleDateString(
    "es-MX",
    { day: "numeric", month: "long", year: "numeric" },
  );
}

export default function EventCard({
  evento,
  onCambiarEstado,
  estadoCambiando = false,
  mostrarAcciones = false,
}) {
  const estados = {
    borrador: "Borrador",
    publicado: "Publicado",
    activo: "Activo",
    finalizado: "Finalizado",
    cancelado: "Cancelado",
  };
  const cancelado = evento.estado === "cancelado";

  return (
    <article className="evento-card">
      <div className="evento-card__imagen">
        {evento.categoria || "Evento Comunitario"}
      </div>

      <div className="evento-card__contenido">
        <div className="evento-card__encabezado">
          <span className="evento-card__categoria">
            {evento.categoria || "General"}
          </span>
          <span className={`evento-card__estado${cancelado ? " evento-card__estado--cancelado" : ""}`}>
            {estados[evento.estado] || evento.estado}
          </span>
        </div>

        <h2 className="evento-card__titulo">
          {evento.nombre}
        </h2>
        
        <p className="evento-card__descripcion">
          {evento.descripcion}
        </p>

        <div className="evento-card__detalles">
          <div className="evento-card__detalle">
            <span className="evento-card__detalle-etiqueta">📅 Fecha:</span>
            <span>{fechaLegible(evento.fecha)}</span>
          </div>
          <div className="evento-card__detalle">
            <span className="evento-card__detalle-etiqueta">⏰ Horario:</span>
            <span>
              {evento.horaInicio || "—"} – {evento.horaFin || "—"}
              {evento.fechaFin && evento.fechaFin !== evento.fecha ? ` (${fechaLegible(evento.fechaFin)})` : ""}
            </span>
          </div>
          <div className="evento-card__detalle">
            <span className="evento-card__detalle-etiqueta">📍 Ubicación:</span>
            <span>{evento.ubicacion || "Por confirmar"}</span>
          </div>
          {evento.capacidadLimitada && (
            <div className="evento-card__detalle">
              <span className="evento-card__detalle-etiqueta">👥 Capacidad:</span>
              <span>{evento.capacidad} asistentes</span>
            </div>
          )}
        </div>

        {mostrarAcciones && obtenerAccionesEvento(evento.estado).length > 0 && (
          <div className="admin-acciones">
            {obtenerAccionesEvento(evento.estado).map((accion) => (
              <button
                key={accion.estado}
                type="button"
                onClick={() => onCambiarEstado?.(evento, accion.estado)}
                disabled={estadoCambiando}
                className={accion.estado === "cancelado" ? "evento-card__cancelar" : "formulario-evento__boton formulario-evento__boton--borrador"}
              >
                {estadoCambiando ? "Actualizando..." : accion.etiqueta}
              </button>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}