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
    <main
      style={{
        width: "min(100% - 32px, 1040px)",
        margin: "40px auto",
        color: "#30283b",
        textAlign: "left",
      }}
    >
      <header style={{ marginBottom: "24px" }}>
        <p
          style={{
            margin: "0 0 8px",
            color: "#7651a5",
            fontSize: "12px",
            fontWeight: "700",
            letterSpacing: "1.2px",
            textTransform: "uppercase",
          }}
        >
          Agenda Ibero
        </p>
        <h1 style={{ margin: "0 0 8px", fontSize: "32px" }}>Próximos eventos</h1>
        <p style={{ margin: 0, color: "#716b75", fontSize: "14px" }}>
          Consulta los eventos de nuestra comunidad.
        </p>
      </header>

      {error && (
        <p
          role="alert"
          style={{
            marginBottom: "20px",
            padding: "12px",
            borderRadius: "8px",
            background: "#fff1ef",
            color: "#913d34",
          }}
        >
          {error}
        </p>
      )}

      {cargando ? (
        <p style={{ color: "#716b75" }}>Cargando eventos...</p>
      ) : (
        <>
          {mostrandoEjemplo && (
            <p style={{ margin: "0 0 12px", color: "#716b75", fontSize: "13px" }}>
              {error
                ? "Tarjeta de ejemplo para mostrar el diseño; no está guardada."
                : "Ejemplo de tarjeta. Al crear eventos aparecerán aquí."}
            </p>
          )}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 290px), 340px))",
              gap: "22px",
            }}
          >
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
          <button
            type="button"
            onClick={() => {
              setCargando(true);
              setError("");
              setActualizar((valor) => valor + 1);
            }}
            disabled={cargando}
            style={{
              marginTop: "22px",
              padding: "9px 14px",
              border: "1px solid #d9d1e2",
              borderRadius: "8px",
              background: "#fff",
              color: "#68468e",
              cursor: "pointer",
            }}
          >
            Actualizar catálogo
          </button>
        </>
      )}
    </main>
  );
}
