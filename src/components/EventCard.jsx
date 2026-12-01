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
<<<<<<< Updated upstream
    <article className="evento-card">
      <div className="evento-card__imagen">
        {evento.categoria || "Evento Comunitario"}
      </div>

      <div className="evento-card__contenido">
        <div className="evento-card__encabezado">
          <span className="evento-card__categoria">
=======
    <article className="anim-card flex h-full flex-col overflow-hidden rounded-2xl border border-[#cfc4dc] bg-[#f3eef8] shadow-sm">
      <div className="flex h-36 w-full items-center justify-center bg-[#ddd0ec] px-4 text-center text-sm font-bold text-[#68468e]">
        {evento.categoria || "Evento Comunitario"}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-md bg-[#e4d9f0] px-2.5 py-1 text-[11px] font-bold tracking-[0.06em] text-[#68468e] uppercase">
>>>>>>> Stashed changes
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

<<<<<<< Updated upstream
        <div className="evento-card__detalles">
          <div className="evento-card__detalle">
            <span className="evento-card__detalle-etiqueta">📅 Fecha:</span>
=======
        <div className="mt-4 space-y-1.5 border-t border-[#ddd3e8] pt-3.5 text-xs text-[#40384a]">
          <div>
            <span className="font-semibold text-[#30283b]">Fecha: </span>
>>>>>>> Stashed changes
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