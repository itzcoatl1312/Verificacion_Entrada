import { useEffect, useState } from "react";
import EventCard from "../components/EventCard";
import { cancelarEvento, cargarEvento } from "../services/eventos";
import { useAuth } from "../hooks/useAuth";

const estadosVisibles = ["activo", "cancelado", "publicado"];

const eventosDeEjemplo = [
  {
    id: "evento-ejemplo-1",
    categoria: "Música",
    nombre: "Concierto de bienvenida",
    descripcion:
      "Celebremos el inicio de un nuevo ciclo con música en vivo y toda la comunidad Ibero.",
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
    descripcion:
      "Exhibición de proyectos de ingeniería, sistemas de gestión y prototipos con códigos QR.",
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
    descripcion:
      "Muestra visual organizada por estudiantes del departamento de arte y arquitectura.",
    fecha: "2026-12-02",
    horaInicio: "12:00",
    horaFin: "18:00",
    ubicacion: "Galería universitaria",
    estado: "activo",
  },
];

export default function Catalogo({ refreshToken = 0 }) {
  const { role } = useAuth();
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
    <main className="mx-auto max-w-[1040px] px-4 py-6">
      <header className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-block rounded-md bg-surface-raised px-2.5 py-1 text-xs font-bold tracking-[0.06em] text-accent uppercase">
            Agenda Ibero
          </span>
          <h1 className="mt-2 text-2xl font-bold text-ink sm:text-3xl">
            Próximos eventos
          </h1>
          <p className="mt-1 text-sm text-muted">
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
          className="cursor-pointer rounded-lg border border-line bg-surface px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-surface-raised/60 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {cargando ? "Actualizando..." : "Actualizar catálogo"}
        </button>
      </header>

      {mostrandoEjemplo && (
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-line bg-surface p-4 text-sm text-ink">
          <span aria-hidden="true">💡</span>
          <div>
            <strong>Modo de demostración visual:</strong> Firebase no está
            configurado o el catálogo está vacío. Mostrando tarjetas de ejemplo
            preliminares.
          </div>
        </div>
      )}

      {error && !mostrandoEjemplo && (
        <div
          role="alert"
          className="mb-6 rounded-xl bg-red-950/50 p-4 text-sm font-medium text-red-200"
        >
          {error}
        </div>
      )}

      {cargando && !mostrandoEjemplo ? (
        <div className="rounded-xl border border-line bg-surface p-6 text-sm font-medium text-accent">
          Cargando eventos...
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {eventosMostrados.map((evento) => (
            <div key={evento.id} className="min-w-0">
              <EventCard
                evento={evento}
                mostrarAcciones={role === "administrador" && !mostrandoEjemplo}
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