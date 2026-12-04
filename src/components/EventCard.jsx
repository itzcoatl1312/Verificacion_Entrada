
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
  onActivar,
  onCancelar,
  accionando = false,
  accionActual = "",
  mostrarAcciones = false,
}) {
  const cancelado = evento.estado === "cancelado";

  return (
    <article className="anim-card flex h-full flex-col overflow-hidden rounded-2xl border border-[#cfc4dc] bg-[#f3eef8] shadow-sm">

      {/* Imagen del evento */}
      <div className="relative h-44 w-full overflow-hidden bg-[#ddd0ec]">
        {evento.imagen ? (
          <img
            src={evento.imagen}
            alt={`Imagen de ${evento.nombre}`}
            className="h-full w-full object-cover"
            loading="lazy"
            onError={(e) => {
              e.currentTarget.style.display = "none";
              e.currentTarget.nextElementSibling.style.display = "flex";
            }}
          />
        ) : null}

        <div
          className="h-full w-full items-center justify-center text-center text-sm font-bold text-[#68468e]"
          style={{ display: evento.imagen ? "none" : "flex" }}
        >
          {evento.categoria || "Evento Comunitario"}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-md bg-[#e4d9f0] px-2.5 py-1 text-[11px] font-bold tracking-[0.06em] text-[#68468e] uppercase">
            {evento.categoria || "General"}
          </span>

          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              cancelado
                ? "bg-[#fff0ef] text-[#a12e29]"
                : "bg-emerald-50 text-emerald-700"
            }`}
          >
            {cancelado ? "Cancelado" : "Activo"}
          </span>
        </div>

        <h2 className="mt-3 text-lg font-bold text-[#30283b]">
          {evento.nombre}
        </h2>

        <p className="mt-1.5 text-sm leading-relaxed text-[#716b78]">
          {evento.descripcion}
        </p>

        <div className="mt-4 space-y-1.5 border-t border-[#ddd3e8] pt-3.5 text-xs text-[#40384a]">
          <div>
            <span className="font-semibold text-[#30283b]">Fecha: </span>
            <span>{fechaLegible(evento.fecha)}</span>
          </div>

          <div>
            <span className="font-semibold text-[#30283b]">Horario: </span>
            <span>
              {evento.horaInicio || "—"} – {evento.horaFin || "—"}
            </span>
          </div>

          <div>
            <span className="font-semibold text-[#30283b]">Ubicación: </span>
            <span>{evento.ubicacion || "Por confirmar"}</span>
          </div>

          {evento.capacidadLimitada && (
            <div>
              <span className="font-semibold text-[#30283b]">Capacidad: </span>
              <span>{evento.capacidad} asistentes</span>
            </div>
          )}
        </div>

        {mostrarAcciones && !cancelado && (
          <div className="mt-4 flex flex-col gap-2">
            {evento.estado === "publicado" && (
              <button
                type="button"
                onClick={onActivar}
                disabled={accionando}
                className="w-full cursor-pointer rounded-lg border-0 bg-[#1f1a2b] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#3a2d54] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {accionando && accionActual === "activar"
                  ? "Activando..."
                  : "Activar evento"}
              </button>
            )}
            <button
              type="button"
              onClick={onCancelar}
              disabled={accionando}
              className="w-full cursor-pointer rounded-lg border border-[#f5c2c0] bg-[#fff5f5] px-4 py-2 text-sm font-semibold text-[#a12e29] transition-colors hover:bg-[#ffe8e7] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {accionando && accionActual === "cancelar"
                ? "Cancelando..."
                : "Cancelar evento"}
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
