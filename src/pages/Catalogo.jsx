import { useState } from "react";
import EventCard from "../components/EventCard";
import { activarEvento, cancelarEvento, finalizarEvento, publicarEvento } from "../services/eventos";
import { useEventos } from "../hooks/useEventos";

export default function Catalogo({ refreshToken = 0, puedeCancelar = false }) {
  const [cancelando, setCancelando] = useState("");
  const { eventos: resultados, cargando, error, recargar } = useEventos({
    incluirPrivados: puedeCancelar,
    refreshToken,
  });
  const [errorOperacion, setErrorOperacion] = useState("");
  const eventos = [...resultados].sort((a, b) => (a.fecha || "").localeCompare(b.fecha || ""));

  async function cambiarEstado(evento, estado) {
    const cancelar = estado === "cancelado";
    if (cancelar && !window.confirm(`¿Cancelar "${evento.nombre}"?`)) return;
    setCancelando(evento.id);
    setErrorOperacion("");
    try {
      if (estado === "publicado") await publicarEvento(evento.id);
      if (estado === "activo") await activarEvento(evento.id);
      if (estado === "finalizado") await finalizarEvento(evento.id);
      if (cancelar) await cancelarEvento(evento.id);
      await recargar();
    } catch (errorCancelacion) {
      setErrorOperacion(errorCancelacion.message || "No fue posible cambiar el estado del evento.");
    } finally {
      setCancelando("");
    }
  }

  return (
    <main className="mx-auto w-full max-w-[1072px] px-4 py-8">
      <header className="mb-7 flex flex-col items-start justify-between gap-5 border-b border-line pb-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-block rounded-sm bg-accent px-2 py-1 text-[11px] font-bold tracking-wider text-accent-ink uppercase">
            Agenda Ibero
          </span>
          <h1 className="my-2 text-[26px] text-ink">
            Próximos eventos
          </h1>
          <p className="m-0 text-sm text-muted">
            Consulta la oferta de eventos y actividades de nuestra comunidad.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setErrorOperacion("");
            void recargar();
          }}
          disabled={cargando}
          className="w-full rounded border border-line bg-surface px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-paper disabled:cursor-wait disabled:opacity-60 sm:w-auto"
        >
          {cargando ? "Actualizando..." : "Actualizar catálogo"}
        </button>
      </header>

      {(error || errorOperacion) && (
        <div role="alert" className="mb-5 rounded-lg bg-red-950/50 px-4 py-3 text-red-200">
          {errorOperacion || error}
        </div>
      )}

      {cargando ? (
        <div className="p-10 text-center text-muted">
          Cargando eventos...
        </div>
      ) : eventos.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {eventos.map((evento) => (
            <div key={evento.id} className="group overflow-hidden rounded-md border border-line bg-surface shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg">
              <EventCard
                evento={evento}
                mostrarAcciones={puedeCancelar}
                estadoCambiando={cancelando === evento.id}
                onCambiarEstado={cambiarEstado}
              />
            </div>
          ))}
        </div>
      ) : (
        <p className="p-10 text-center text-muted">No hay eventos disponibles.</p>
      )}
    </main>
  );
}