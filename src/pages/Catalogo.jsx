import { useState } from "react";
import EventCard from "../components/EventCard";
import { activarEvento, cancelarEvento, finalizarEvento, publicarEvento } from "../services/eventos";
import { useEventos } from "../hooks/useEventos";
import "../Catalogo.css";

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
    <main className="catalogo-page">
      <header className="catalogo-header">
        <div>
          <span className="catalogo-eyebrow">
            Agenda Ibero
          </span>
          <h1 className="catalogo-title">
            Próximos eventos
          </h1>
          <p className="catalogo-description">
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
          className="catalogo-refresh"
        >
          {cargando ? "Actualizando..." : "Actualizar catálogo"}
        </button>
      </header>

      {(error || errorOperacion) && (
        <div role="alert" className="catalogo-error">
          {errorOperacion || error}
        </div>
      )}

      {cargando ? (
        <div className="catalogo-loading">
          Cargando eventos...
        </div>
      ) : eventos.length > 0 ? (
        <div className="catalogo-grid">
          {eventos.map((evento) => (
            <div key={evento.id} className="catalogo-card">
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
        <p className="catalogo-loading">No hay eventos disponibles.</p>
      )}
    </main>
  );
}