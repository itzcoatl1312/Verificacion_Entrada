import { useEffect, useState } from "react";
import { cargarEventosDisponibles } from "../services/eventos";
import { crearBoleto } from "../services/boletos";
import { useAuth } from "../hooks/useAuth";

export default function Visitante() {
  const { user, profile } = useAuth();
  const [eventos, setEventos] = useState([]);
  const [reservando, setReservando] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let vigente = true;
    cargarEventosDisponibles()
      .then((lista) => {
        if (vigente) setEventos(lista);
      })
      .catch((errorCarga) => {
        if (vigente) setError(errorCarga.message);
      });
    return () => {
      vigente = false;
    };
  }, []);

  async function reservar(evento) {
    if (!user?.uid) {
      setError("Inicia sesión como visitante para reservar.");
      return;
    }
    setReservando(evento.id);
    setError("");
    setMensaje("");
    try {
      await crearBoleto({ evento, usuarioId: user.uid });
      setMensaje(`Boleto generado para "${evento.nombre}". Consulta Mis boletos.`);
    } catch (errorReserva) {
      setError(errorReserva.message);
    } finally {
      setReservando("");
    }
  }

  return (
    <main className="mx-auto max-w-[1040px] px-4 py-6">
      <header className="mb-4">
        <span className="inline-block rounded-md bg-[#e4d9f0] px-2.5 py-1 text-xs font-bold tracking-[0.06em] text-[#68468e] uppercase">
          Visitante
        </span>
        <h1 className="mt-2 text-2xl font-bold text-[#30283b] sm:text-3xl">
          Reservar acceso
        </h1>
      </header>

      {error && (
        <div
          role="alert"
          className="mb-4 rounded-xl bg-[#fff0ef] p-4 text-sm font-medium text-[#a12e29]"
        >
          {error}
        </div>
      )}

      {mensaje && (
        <div className="mb-4 rounded-xl border border-[#cfc4dc] bg-[#f3eef8] p-4 text-sm font-medium text-[#30283b]">
          <strong>{mensaje}</strong>
        </div>
      )}

      <p className="mb-6 text-sm text-[#716b78]">
        Reservando como {profile?.nombre || user?.email || "visitante"}.
      </p>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {eventos.map((evento) => (
          <article
            key={evento.id}
            className="flex flex-col overflow-hidden rounded-2xl border border-[#cfc4dc] bg-[#f3eef8] shadow-sm"
          >
            <div className="h-44 w-full overflow-hidden bg-[#ddd0ec]">
            {evento.imagen ? (
            <img
            src={evento.imagen}
              alt={`Portada de ${evento.nombre}`}
              className="h-full w-full object-cover"
                loading="lazy"
    />
  ) : (
    <div className="flex h-full w-full items-center justify-center px-4 text-center text-sm font-bold text-[#68468e]">
      {evento.categoria || "Evento"}
    </div>
  )}
</div>
            <div className="flex flex-1 flex-col p-5">
              <span className="inline-block w-fit rounded-md bg-[#e4d9f0] px-2.5 py-1 text-[11px] font-bold tracking-[0.06em] text-[#68468e] uppercase">
                {evento.categoria || "General"}
              </span>
              <h2 className="mt-2.5 text-lg font-bold text-[#30283b]">
                {evento.nombre}
              </h2>
              <p className="mt-1.5 flex-1 text-sm leading-relaxed text-[#716b78]">
                {evento.descripcion}
              </p>
              <button
                type="button"
                onClick={() => reservar(evento)}
                disabled={reservando === evento.id}
                className="mt-4 w-full cursor-pointer rounded-lg border-0 bg-[#1f1a2b] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#3a2d54] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {reservando === evento.id ? "Generando..." : "Reservar boleto"}
              </button>
            </div>
          </article>
        ))}
      </div>

      {eventos.length === 0 && (
        <p className="mt-4 rounded-xl border border-[#cfc4dc] bg-[#f3eef8] p-6 text-sm font-medium text-[#68468e]">
          No hay eventos disponibles para reservar.
        </p>
      )}
    </main>
  );
}