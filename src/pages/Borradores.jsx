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
            className="mb-3 cursor-pointer rounded-lg border border-[#68468e] bg-[#f3eef8] px-3.5 py-2 text-sm font-semibold text-[#68468e] transition-colors hover:bg-[#e4d9f0]"
          >
            Volver a borradores
          </button>
          <div>
            <span className="inline-block rounded-md bg-[#e4d9f0] px-2.5 py-1 text-xs font-bold tracking-[0.06em] text-[#68468e] uppercase">
              Edición de borrador
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-bold text-[#30283b] sm:text-3xl">
            {seleccionado.nombre}
          </h1>
          <p className="mt-1 text-sm text-[#716b78]">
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
        <span className="inline-block rounded-md bg-[#e4d9f0] px-2.5 py-1 text-xs font-bold tracking-[0.06em] text-[#68468e] uppercase">
          Administración
        </span>
        <h1 className="mt-2 text-2xl font-bold text-[#30283b] sm:text-3xl">
          Borradores
        </h1>
        <p className="mt-1 text-sm text-[#716b78]">
          Los borradores modificados más recientemente aparecen primero.
        </p>
      </header>

      {error && (
        <div
          role="alert"
          className="mb-4 rounded-xl bg-[#fff0ef] p-4 text-sm font-medium text-[#a12e29]"
        >
          {error}
        </div>
      )}

      {cargando && (
        <p className="rounded-xl border border-[#cfc4dc] bg-[#f3eef8] p-6 text-sm font-medium text-[#68468e]">
          Cargando borradores...
        </p>
      )}

      {!cargando && !error && eventos.length === 0 && (
        <section className="rounded-2xl border border-[#cfc4dc] bg-[#f3eef8] p-6 shadow-sm">
          <p className="text-sm text-[#716b78]">
            No hay borradores. Usa “Guardar borrador” al crear un evento para encontrarlo aquí.
          </p>
        </section>
      )}

      <div className="space-y-4">
        {eventos.map((evento) => (
          <article
            key={evento.id}
            className="flex flex-col justify-between gap-4 rounded-2xl border border-[#cfc4dc] bg-[#f3eef8] p-5 shadow-sm sm:flex-row sm:items-center"
          >
            <div className="min-w-0 flex-1">
              <span className="inline-block rounded-md bg-[#e4d9f0] px-2.5 py-1 text-[11px] font-bold tracking-[0.06em] text-[#68468e] uppercase">
                Borrador
              </span>
              <h2 className="mt-2 text-lg font-bold text-[#30283b]">
                {evento.nombre}
              </h2>
              <p className="mt-1 text-sm text-[#716b78]">
                {evento.descripcion}
              </p>
              <p className="mt-2 text-xs font-medium text-[#40384a]">
                {evento.fecha || "Fecha pendiente"} · {evento.ubicacion || "Ubicación pendiente"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSeleccionado(evento)}
              className="shrink-0 cursor-pointer rounded-lg border-0 bg-[#1f1a2b] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#3a2d54]"
            >
              Editar borrador
            </button>
          </article>
        ))}
      </div>
    </main>
  );
}