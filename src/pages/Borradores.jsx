import { useEffect, useState } from "react";
import FormularioEvento from "../components/FormularioEvento";
import { cargarEvento } from "../services/eventos";

function obtenerFechaModificacion(evento) {
  return evento.actualizadoEn?.toMillis?.() || evento.creadoEn?.toMillis?.() || 0;
}

export default function Borradores() {
  const [eventos, setEventos] = useState([]);
  const [seleccionado, setSeleccionado] = useState(null);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(true);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let vigente = true;
    cargarEvento()
      .then((lista) => {
        if (!vigente) return;
        const borradores = lista
          .filter((evento) => evento.estado === "borrador")
          .sort((a, b) => obtenerFechaModificacion(b) - obtenerFechaModificacion(a));
        setEventos(borradores);
        setError("");
      })
      .catch((errorCarga) => {
        if (vigente) {
          setError(errorCarga.message || "No fue posible cargar los borradores.");
        }
      })
      .finally(() => {
        if (vigente) setCargando(false);
      });

    return () => {
      vigente = false;
    };
  }, [revision]);

  if (seleccionado) {
    return (
      <main className="mx-auto max-w-[1040px] px-4 py-6">
        <header className="mb-6">
          <button
            type="button"
            onClick={() => setSeleccionado(null)}
            className="mb-3 cursor-pointer rounded-lg border border-magenta bg-surface px-3.5 py-2 text-sm font-semibold text-accent transition-colors hover:bg-surface-raised"
          >
            Volver a borradores
          </button>
          <div>
            <span className="inline-block rounded-md bg-surface-raised px-2.5 py-1 text-xs font-bold tracking-[0.06em] text-accent uppercase">
              Edición de borrador
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-bold text-ink sm:text-3xl">
            {seleccionado.nombre}
          </h1>
          <p className="mt-1 text-sm text-muted">
            Actualiza la información o publica el evento cuando esté listo.
          </p>
        </header>

        <FormularioEvento
          key={seleccionado.id}
          eventoExistente={seleccionado}
          onGuardado={() => {
            setSeleccionado(null);
            setCargando(true);
            setRevision((valor) => valor + 1);
          }}
        />
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-[1040px] px-4 py-6">
      <header className="mb-6">
        <span className="inline-block rounded-md bg-surface-raised px-2.5 py-1 text-xs font-bold tracking-[0.06em] text-accent uppercase">
          Administración
        </span>
        <h1 className="mt-2 text-2xl font-bold text-ink sm:text-3xl">
          Borradores
        </h1>
        <p className="mt-1 text-sm text-muted">
          Los borradores modificados más recientemente aparecen primero.
        </p>
      </header>

      {error && (
        <div
          role="alert"
          className="mb-4 rounded-xl bg-red-950/50 p-4 text-sm font-medium text-red-200"
        >
          {error}
        </div>
      )}

      {cargando && (
        <p className="rounded-xl border border-line bg-surface p-6 text-sm font-medium text-accent">
          Cargando borradores...
        </p>
      )}

      {!cargando && !error && eventos.length === 0 && (
        <section className="rounded-2xl border border-line bg-surface p-6 shadow-sm">
          <p className="text-sm text-muted">
            No hay borradores. Usa “Guardar borrador” al crear un evento para encontrarlo aquí.
          </p>
        </section>
      )}

      <div className="space-y-4">
        {eventos.map((evento) => (
          <article
            key={evento.id}
            className="flex flex-col justify-between gap-4 rounded-2xl border border-line bg-surface p-5 shadow-sm sm:flex-row sm:items-center"
          >
            <div className="min-w-0 flex-1">
              <span className="inline-block rounded-md bg-surface-raised px-2.5 py-1 text-[11px] font-bold tracking-[0.06em] text-accent uppercase">
                Borrador
              </span>
              <h2 className="mt-2 text-lg font-bold text-ink">
                {evento.nombre}
              </h2>
              <p className="mt-1 text-sm text-muted">
                {evento.descripcion}
              </p>
              <p className="mt-2 text-xs font-medium text-ink">
                {evento.fecha || "Fecha pendiente"} · {evento.ubicacion || "Ubicación pendiente"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSeleccionado(evento)}
              className="shrink-0 cursor-pointer rounded-lg border-0 bg-magenta px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-magenta-dark"
            >
              Editar borrador
            </button>
          </article>
        ))}
      </div>
    </main>
  );
}