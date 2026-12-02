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
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-sm">
      <div className="flex h-36 w-full items-center justify-center bg-purple/20 px-4 text-center text-sm font-bold text-accent">
        {evento.categoria || "Evento Comunitario"}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-md bg-surface-raised px-2.5 py-1 text-[11px] font-bold tracking-[0.06em] text-accent uppercase">
            {evento.categoria || "General"}
          </span>
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              cancelado
                ? "bg-red-950/50 text-red-200"
                : "bg-emerald-950/60 text-emerald-200"
            }`}
          >
            {cancelado ? "Cancelado" : "Activo"}
          </span>
        </div>

        <h2 className="mt-3 text-lg font-bold text-ink">
          {evento.nombre}
        </h2>

        <p className="mt-1.5 text-sm leading-relaxed text-muted">
          {evento.descripcion}
        </p>

        <div className="mt-4 space-y-1.5 border-t border-line pt-3.5 text-xs text-ink">
          <div>
            <span className="font-semibold text-ink">Fecha: </span>
            <span>{fechaLegible(evento.fecha)}</span>
          </div>
          <div>
            <span className="font-semibold text-ink">Horario: </span>
            <span>
              {evento.horaInicio || "—"} – {evento.horaFin || "—"}
            </span>
          </div>
          <div>
            <span className="font-semibold text-ink">Ubicación: </span>
            <span>{evento.ubicacion || "Por confirmar"}</span>
          </div>
          {evento.capacidadLimitada && (
            <div>
              <span className="font-semibold text-ink">Capacidad: </span>
              <span>{evento.capacidad} asistentes</span>
            </div>
          )}
        </div>

        {mostrarAcciones && !cancelado && (
          <button
            type="button"
            onClick={onCancelar}
            disabled={cancelando}
            className="mt-4 w-full cursor-pointer rounded-lg border border-red-500/60 bg-red-950/40 px-4 py-2 text-sm font-semibold text-red-200 transition-colors hover:bg-red-950/70 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {cancelando ? "Cancelando..." : "Cancelar evento"}
          </button>
        )}
      </div>
    </article>
  );
}