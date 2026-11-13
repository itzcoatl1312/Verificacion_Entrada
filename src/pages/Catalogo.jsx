import { useEffect, useState } from "react";
import EventCard from "../components/EventCard";
import { cancelarEvento, cargarEvento } from "../services/eventos";

const estadosVisibles = ["activo", "cancelado", "publicado"];

const eventosDeEjemplo = [
  {
    id: "evento-ejemplo-1",
    categoria: "Música",
    nombre: "Concierto de bienvenida",
    descripcion: "Celebremos el inicio de un nuevo ciclo con música en vivo y toda la comunidad Ibero.",
    fecha: "2026-11-20",
    horaInicio: "18:00",
    horaFin: "21:00",
    ubicacion: "Auditorio Ibero",
    estado: "activo",
  },
  {
    id: "evento-ejemplo-2",
    categoria: "Académico",
    nombre: "Feria de Innovación Tecnológica",
    descripcion: "Exhibición de proyectos de ingeniería, sistemas de gestión y prototipos con códigos QR.",
    fecha: "2026-11-25",
    horaInicio: "10:00",
    horaFin: "15:00",
    ubicacion: "Explanada central",
    estado: "activo",
  },
  {
    id: "evento-ejemplo-3",
    categoria: "Cultural",
    nombre: "Exposición de Arte Contemporáneo",
    descripcion: "Muestra visual organizada por estudiantes del departamento de arte y arquitectura.",
    fecha: "2026-12-02",
    horaInicio: "12:00",
    horaFin: "18:00",
    ubicacion: "Galería universitaria",
    estado: "activo",
  },
];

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
  const eventosMostrados = mostrandoEjemplo ? eventosDeEjemplo : eventos;

  return (
    <main
      style={{
        maxWidth: "1040px",
        margin: "0 auto",
        padding: "32px 16px",
      }}
    >
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          marginBottom: "28px",
          borderBottom: "1px solid #e8e3dc",
          paddingBottom: "16px",
        }}
      >
        <div>
          <span
            style={{
              fontSize: "11px",
              fontWeight: "700",
              textTransform: "uppercase",
              letterSpacing: "0.05em",
              color: "#68468e",
              background: "#f1ebf7",
              padding: "4px 8px",
              borderRadius: "4px",
            }}
          >
            Agenda Ibero
          </span>
          <h1
            style={{
              fontSize: "26px",
              color: "#30283b",
              margin: "8px 0 4px 0",
            }}
          >
            Próximos eventos
          </h1>
          <p style={{ color: "#665e6d", margin: 0, fontSize: "14px" }}>
            Consulta la oferta de eventos y actividades de nuestra comunidad.
          </p>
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
            padding: "8px 16px",
            background: "#fff",
            border: "1px solid #dcd6d0",
            borderRadius: "8px",
            color: "#30283b",
            cursor: "pointer",
            fontWeight: "500",
            fontSize: "14px",
          }}
        >
          {cargando ? "Actualizando..." : "Actualizar catálogo"}
        </button>
      </header>

      {/* Alerta unificada si Firebase no está conectado o se muestran ejemplos */}
      {mostrandoEjemplo && (
        <div
          style={{
            padding: "14px 18px",
            background: "#fdf8ee",
            color: "#854f0b",
            borderRadius: "10px",
            marginBottom: "24px",
            fontSize: "135x",
            border: "1px solid #fae1bb",
            display: "flex",
            alignities: "center",
            gap: "10px"
          }}
        >
          <span style={{fontWeight:'bold', color:"#9b1c1c"}}>!</span>
          <div>
            <strong>Modo de demostración visual:</strong> Firebase no está configurado o el catálogo está vacío. Mostrando tarjetas de ejemplo preliminares.
          </div>
        </div>
      )}

      {error && !mostrandoEjemplo && (
        <div
          role="alert"
          style={{
            padding: "12px 16px",
            background: "#fde8e8",
            color: "#9b1c1c",
            borderRadius: "8px",
            marginBottom: "20px",
            fontSize: "14px",
          }}
        >
          {error}
        </div>
      )}

      {cargando && !mostrandoEjemplo ? (
        <div style={{ textAlign: "center", padding: "40px", color: "#665e6d" }}>
          Cargando eventos...
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
            gap: "20px",
          }}
        >
          {eventosMostrados.map((evento) => (
            <div
              key={evento.id}
              style={{
                background: "#fff",
                borderRadius: "12px",
                border: "1px solid #e8e3dc",
                boxShadow: "0 2px 4px rgba(0,0,0,0.02)",
                overflow: "hidden",
                transition: "transform 0.2s ease, box-shadow 0.2s ease",
              }}
            >
              <EventCard
                evento={evento}
                mostrarAcciones={!mostrandoEjemplo}
                cancelando={cancelando === evento.id}
                onCancelar={() => manejarCancelacion(evento)}
              />
            </div>
          ))}
        </div>
      )}
    </main>
  );
}