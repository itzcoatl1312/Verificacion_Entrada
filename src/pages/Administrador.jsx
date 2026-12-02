import { useCallback, useEffect, useState } from "react";
import { activarEvento, cancelarEvento, finalizarEvento, publicarEvento } from "../services/eventos";
import { cargarValidaciones } from "../services/validaciones";
import { obtenerAccionesEvento } from "../logic/evento";
import { useEventos } from "../hooks/useEventos";

export default function Administrador() {
  const { eventos, cargando, error: errorEventos, recargar } = useEventos({
    incluirPrivados: true,
  });
  const [historial, setHistorial] = useState([]);
  const [error, setError] = useState("");
  const [actualizandoEvento, setActualizandoEvento] = useState("");

  const cargarHistorial = useCallback(async () => {
    try {
      setHistorial(await cargarValidaciones());
    } catch (errorCarga) {
      setError(errorCarga.message || "No fue posible cargar el historial.");
    }
  }, []);

  useEffect(() => {
    let vigente = true;
    cargarValidaciones()
      .then((lista) => {
        if (vigente) setHistorial(lista);
      })
      .catch((errorCarga) => {
        if (vigente) setError(errorCarga.message || "No fue posible cargar el historial.");
      });
    return () => {
      vigente = false;
    };
  }, []);

  async function cambiarEstadoEvento(evento, estado) {
    try {
      setError("");
      setActualizandoEvento(evento.id);
      if (estado === "publicado") await publicarEvento(evento.id);
      if (estado === "activo") await activarEvento(evento.id);
      if (estado === "finalizado") await finalizarEvento(evento.id);
      if (estado === "cancelado") await cancelarEvento(evento.id);
      await recargar();
      await cargarHistorial();
    } catch (errorCambio) {
      setError(errorCambio.message || "No fue posible actualizar el evento.");
    } finally {
      setActualizandoEvento("");
    }
  }

  const errorVisible = error || errorEventos;

  return (
    <main className="mx-auto w-full max-w-[852px] px-4 py-8">
      <header className="mb-7 border-b border-line pb-4">
        <span className="mb-2 inline-block rounded-sm bg-accent px-2 py-1 text-[11px] font-bold tracking-wider text-accent-ink uppercase">Administración</span>
        <h1 className="my-2 text-[26px] text-ink">Panel administrativo</h1>
        <p className="m-0 text-sm text-muted">
          La administración de cuentas y roles se realiza directamente en Firebase.
        </p>
      </header>

      {errorVisible && <div role="alert" className="mt-4 rounded-lg bg-red-950/50 px-4 py-3 text-sm text-red-200">{errorVisible}</div>}

      <section className="mb-5 rounded-md border border-line bg-surface p-6 shadow-sm max-[480px]:p-[18px]">
        <h2 className="mb-4 text-lg text-ink">Eventos</h2>
        {cargando && <p className="p-10 text-center text-muted">Cargando eventos...</p>}
        {eventos.map((item) => (
          <div key={item.id} className="flex flex-col justify-between gap-3 border-b border-line py-2.5 sm:flex-row sm:items-center">
            <span>{item.nombre} — {item.estado}</span>
            <span className="flex flex-wrap gap-2">
              {obtenerAccionesEvento(item.estado).map((accion) => (
                <button
                  key={accion.estado}
                  type="button"
                  onClick={() => cambiarEstadoEvento(item, accion.estado)}
                  disabled={actualizandoEvento === item.id}
                  className={accion.estado === "cancelado"
                    ? "rounded border border-red-900 bg-red-950/50 px-3 py-2 text-[13px] font-semibold text-red-300 transition hover:bg-red-950/60 disabled:cursor-wait"
                    : "rounded border border-line bg-surface px-4 py-2.5 font-bold tracking-wide text-ink uppercase transition-colors hover:bg-paper disabled:cursor-wait"
                  }
                >
                  {accion.etiqueta}
                </button>
              ))}
            </span>
          </div>
        ))}
        {!cargando && eventos.length === 0 && <p className="text-sm text-muted">Todavía no hay eventos registrados.</p>}
      </section>

      <section className="rounded-md border border-line bg-surface p-6 shadow-sm max-[480px]:p-[18px]">
        <h2 className="mb-4 text-lg text-ink">Historial de accesos</h2>
        {historial.map((item) => (
          <div key={item.id} className="flex flex-col gap-1 border-b border-line py-2 text-sm text-muted">
            <strong>{item.resultado === "autorizado" ? "Acceso autorizado" : "Acceso rechazado"}</strong>
            <span>{item.eventoNombre || "Código desconocido"} — {item.motivo || "Sin rechazo"}</span>
          </div>
        ))}
        {historial.length === 0 && <p className="text-sm text-muted">Todavía no hay intentos registrados.</p>}
      </section>
    </main>
  );
}
