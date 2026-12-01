import { useEffect, useState } from "react";
import EventCard from "../components/EventCard";
import { cancelarEvento, cargarEvento } from "../services/eventos";
import "../Catalogo.css";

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
    <main className="catalogo-page">
      <header className="catalogo-header">
        <div>
<<<<<<< Updated upstream
          <span className="catalogo-eyebrow">
=======
          <span className="inline-block rounded-md bg-[#e4d9f0] px-2.5 py-1 text-xs font-bold tracking-[0.06em] text-[#68468e] uppercase">
>>>>>>> Stashed changes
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
            setCargando(true);
            setError("");
            setActualizar((valor) => valor + 1);
          }}
          disabled={cargando}
<<<<<<< Updated upstream
          className="catalogo-refresh"
=======
          className="cursor-pointer rounded-lg border border-[#d9d3df] bg-[#f3eef8] px-4 py-2.5 text-sm font-semibold text-[#30283b] transition-colors hover:bg-[#e4d9f0]/60 disabled:cursor-not-allowed disabled:opacity-60"
>>>>>>> Stashed changes
        >
          {cargando ? "Actualizando..." : "Actualizar catálogo"}
        </button>
      </header>

      {/* Alerta unificada si Firebase no está conectado o se muestran ejemplos */}
      {mostrandoEjemplo && (
<<<<<<< Updated upstream
        <div className="catalogo-demo">
          <span>💡</span>
=======
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-[#cfc4dc] bg-[#f3eef8] p-4 text-sm text-[#40384a]">
          <span aria-hidden="true">💡</span>
>>>>>>> Stashed changes
          <div>
            <strong>Modo de demostración visual:</strong> Firebase no está configurado o el catálogo está vacío. Mostrando tarjetas de ejemplo preliminares.
          </div>
        </div>
      )}

      {error && !mostrandoEjemplo && (
        <div role="alert" className="catalogo-error">
          {error}
        </div>
      )}

      {cargando && !mostrandoEjemplo ? (
<<<<<<< Updated upstream
        <div className="catalogo-loading">
=======
        <div className="rounded-xl border border-[#cfc4dc] bg-[#f3eef8] p-6 text-sm font-medium text-[#68468e]">
>>>>>>> Stashed changes
          Cargando eventos...
        </div>
      ) : (
        <div className="catalogo-grid">
          {eventosMostrados.map((evento) => (
            <div key={evento.id} className="catalogo-card">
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