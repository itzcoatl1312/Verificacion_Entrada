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
    <article className="flex h-full flex-col bg-surface text-left text-ink">
      <div className="flex h-[130px] items-center justify-center overflow-hidden border-b border-line bg-gradient-to-br from-magenta/20 to-purple/30 text-sm font-semibold tracking-wide text-ink">
        {evento.imagen ? (
          <img
            src={evento.imagen}
            alt={`Imagen de ${evento.nombre}`}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        ) : (
          evento.categoria || "Evento Comunitario"
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2 flex items-center justify-between gap-3">
          <span className="rounded-full bg-paper px-2.5 py-1 text-[11px] font-bold text-ink uppercase">
            {evento.categoria || "General"}
          </span>
          <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
            cancelado ? "bg-red-950/60 text-red-200" : "bg-green-950/50 text-green-200"
          }`}>
            {estados[evento.estado] || evento.estado}
          </span>
        </div>

        <h2 className="my-2.5 text-lg leading-tight text-ink">
          {evento.nombre}
        </h2>
        
        <p className="mb-4 flex-1 text-[13px] leading-relaxed text-muted">
          {evento.descripcion}
        </p>

        <div className="grid gap-2 border-t border-line pt-3.5 text-[13px] text-muted">
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-ink">📅 Fecha:</span>
            <span>{fechaLegible(evento.fecha)}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-ink">⏰ Horario:</span>
            <span>
              {evento.horaInicio || "—"} – {evento.horaFin || "—"}
              {evento.fechaFin && evento.fechaFin !== evento.fecha ? ` (${fechaLegible(evento.fechaFin)})` : ""}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-ink">📍 Ubicación:</span>
            <span>{evento.ubicacion || "Por confirmar"}</span>
          </div>
          {evento.capacidadLimitada && (
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-ink">👥 Capacidad:</span>
              <span>{evento.capacidad} asistentes</span>
            </div>
          )}
        </div>

        {mostrarAcciones && obtenerAccionesEvento(evento.estado).length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {obtenerAccionesEvento(evento.estado).map((accion) => (
              <button
                key={accion.estado}
                type="button"
                onClick={() => onCambiarEstado?.(evento, accion.estado)}
                disabled={estadoCambiando}
                className={accion.estado === "cancelado"
                  ? "w-full rounded border border-red-900 bg-red-950/50 px-3 py-2 text-[13px] font-semibold text-red-300 transition hover:bg-red-950/60 disabled:cursor-wait"
                  : "rounded border border-line bg-surface px-4 py-2 font-bold tracking-wide text-ink uppercase transition-colors hover:bg-paper"}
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