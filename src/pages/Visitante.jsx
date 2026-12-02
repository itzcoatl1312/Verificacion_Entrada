import { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { useEventos } from "../hooks/useEventos";
import { crearBoleto } from "../services/boletos";

export default function Visitante() {
  const { eventos: disponibles, cargando, error: errorEventos } = useEventos();
  const { user } = useAuth();
  const [reservando, setReservando] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");
  const eventos = disponibles.filter((item) => ["activo", "publicado"].includes(item.estado));

  async function reservar(evento) {
    if (!user?.uid) {
      setError("Inicia sesión con una cuenta de visitante para reservar.");
      return;
    }
    setReservando(evento.id);
    setError("");
    setMensaje("");
    try {
      await crearBoleto({ evento });
      setMensaje(`Boleto generado para "${evento.nombre}". Consulta Mis boletos.`);
    } catch (errorReserva) {
      setError(errorReserva.message || "No fue posible reservar el boleto.");
    } finally {
      setReservando("");
    }
  }

  const errorVisible = error || errorEventos;

  return (
    <main className="mx-auto w-full max-w-[1072px] px-4 py-8">
      <header className="mb-7 flex flex-col items-start justify-between gap-5 border-b border-line pb-4 sm:flex-row sm:items-end">
        <div><span className="inline-block rounded-sm bg-accent px-2 py-1 text-[11px] font-bold tracking-wider text-accent-ink uppercase">Visitante</span><h1 className="my-2 text-[26px] text-ink">Reservar acceso</h1></div>
      </header>
      {errorVisible && <div role="alert" className="mb-5 rounded-lg bg-red-950/50 px-4 py-3 text-red-200">{errorVisible}</div>}
      {mensaje && <div className="mb-6 flex items-center gap-2.5 rounded-lg border border-amber-800 bg-amber-950/50 px-[18px] py-3.5 text-sm text-amber-200"><strong>{mensaje}</strong></div>}
      {cargando ? (
        <p className="p-10 text-center text-muted">Cargando eventos...</p>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {eventos.map((evento) => (
          <article key={evento.id} className="overflow-hidden rounded-md border border-line bg-surface shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg">
            <div className="flex h-full flex-col bg-surface text-left text-ink">
              <div className="flex h-[130px] items-center justify-center overflow-hidden border-b border-line bg-gradient-to-br from-magenta/20 to-purple/30 text-sm font-semibold tracking-wide text-ink">
                {evento.imagen ? (
                  <img
                    src={evento.imagen}
                    alt={`Imagen de ${evento.nombre}`}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  evento.categoria || "Evento"
                )}
              </div>
              <div className="flex flex-1 flex-col p-5">
                <span className="self-start rounded-full bg-paper px-2.5 py-1 text-[11px] font-bold text-ink uppercase">{evento.categoria || "General"}</span>
                <h2 className="my-2.5 text-lg leading-tight text-ink">{evento.nombre}</h2>
                <p className="mb-4 flex-1 text-[13px] leading-relaxed text-muted">{evento.descripcion}</p>
                <button type="button" onClick={() => reservar(evento)} disabled={reservando === evento.id} className="rounded border border-magenta bg-magenta px-4 py-2.5 font-bold tracking-wide text-white uppercase transition-colors hover:border-magenta-dark hover:bg-magenta-dark disabled:cursor-wait disabled:opacity-60">
                  {reservando === evento.id ? "Generando..." : "Reservar boleto"}
                </button>
              </div>
            </div>
          </article>
        ))}
        </div>
      )}
      {!cargando && eventos.length === 0 && <p className="p-10 text-center text-muted">No hay eventos disponibles para reservar.</p>}
    </main>
  );
}
