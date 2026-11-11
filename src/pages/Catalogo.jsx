import { useEffect, useState } from "react";
import EventCard from "../components/EventCard";
import { cancelarEvento, cargarEvento } from "../services/eventos";

const estadosVisibles = ["activo", "cancelado", "publicado"];

const eventoDeEjemplo = {
  id: "evento-ejemplo",
  categoria: "Música",
  nombre: "Concierto de bienvenida",
  descripcion:
    "Celebremos el inicio de un nuevo ciclo con música en vivo y toda la comunidad Ibero.",
  fecha: "2026-11-20",
  horaInicio: "18:00",
  horaFin: "21:00",
  ubicacion: "Auditorio Ibero",
  estado: "activo",
};

export default function Catalogo({ refreshToken = 0 }) {
  const [eventos, setEventos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [cancelando, setCancelando] = useState("");
  const [actualizar, setActualizar] = useState(0);

  useEffect(() => {
    let vigente = true;
    cargarEvento()
      .then((resultados) => {
        if (!vigente) return;
        const visibles = resultados
          .filter((evento) => estadosVisibles.includes(evento.estado))
          .sort((a, b) => (a.fecha || "").localeCompare(b.fecha || ""));
        setEventos(visibles);
      })
      .catch((errorCarga) => {
        if (vigente) {
          setError(errorCarga.message || "No fue posible cargar los eventos.");
        }
      })
      .finally(() => {
        if (vigente) setCargando(false);
      });

    return () => {
      vigente = false;
    };
  }, [refreshToken, actualizar]);

  async function manejarCancelacion(evento) {
    if (!window.confirm(`¿Cancelar "${evento.nombre}"?`)) return;

    setCancelando(evento.id);
    setError("");
    setCargando(true);
    try {
      await cancelarEvento(evento.id);
      setActualizar((valor) => valor + 1);
    } catch (errorCancelacion) {
      setError(errorCancelacion.message || "No fue posible cancelar el evento.");
    } finally {
      setCancelando("");
    }
  }

  const mostrandoEjemplo = eventos.length === 0;
  const eventosMostrados = mostrandoEjemplo ? [eventoDeEjemplo] : eventos;

  return (
    <main>
      <header style={{ marginBottom: "24px" }}>
        <p>
          Agenda Ibero
        </p>
        <h1>Próximos eventos</h1>
        <p>Consulta los eventos de nuestra comunidad.</p>
      </header>

      {error && (<p role="alert">{error}</p>)}

      {cargando ? (
        <p>Cargando eventos...</p>
      ) : (
        <>
          {mostrandoEjemplo && (
            <p>
              {error
                ? "Tarjeta de ejemplo para mostrar el diseño; no está guardada."
                : "Ejemplo de tarjeta. Al crear eventos aparecerán aquí."}
            </p>
          )}
          <div>
            {eventosMostrados.map((evento) => (
              <EventCard
                key={evento.id}
                evento={evento}
                mostrarAcciones={!mostrandoEjemplo}
                cancelando={cancelando === evento.id}
                onCancelar={() => manejarCancelacion(evento)}
              />
            ))}
          </div>
          <button type="button" onClick={() => {
            setCargando(true);
            setError("");
            setActualizar((valor) => valor + 1);
          }}
            disabled={cargando}
          > Actualizar catálogo </button>
        </>
      )}
    </main>
  );
}
