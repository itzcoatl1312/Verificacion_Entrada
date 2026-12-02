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
  onCancelar,
  cancelando = false,
  mostrarAcciones = false,
}) {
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
            {cancelado ? "Cancelado" : "Activo"}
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
            <span>{evento.horaInicio || "—"} – {evento.horaFin || "—"}</span>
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

        {mostrarAcciones && !cancelado && (
          <button
            type="button"
            onClick={onCancelar}
            disabled={cancelando}
            className="evento-card__cancelar"
          >
            {cancelando ? "Cancelando..." : "Cancelar evento"}
          </button>
        )}
      </div>
    </article>
  );
}