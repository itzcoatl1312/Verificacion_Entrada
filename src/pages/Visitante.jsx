import { useEffect, useState } from "react";
import { escucharEventosPublicos } from "../services/eventos";
import { crearBoleto, escucharReservasUsuario } from "../services/boletos";
import { useAuth } from "../hooks/useAuth";

function aforoCompleto(evento) {
  const capacidadDefinida =
    evento.capacidadLimitada === true ||
    (evento.capacidad !== null && evento.capacidad !== undefined);
  return (
    capacidadDefinida &&
    Number(evento.boletosEmitidos || 0) >= Number(evento.capacidad)
  );
}

function contadorBoletosValido(evento) {
  return Number.isInteger(evento.boletosEmitidos) && evento.boletosEmitidos >= 0;
}

export default function Visitante() {
  const { user, profile } = useAuth();
  const [eventos, setEventos] = useState([]);
  const [reservasUsuario, setReservasUsuario] = useState({
    usuarioId: "",
    eventos: new Set(),
  });
  const [reservando, setReservando] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let vigente = true;
    const dejarDeEscuchar = escucharEventosPublicos(
      (lista) => {
        if (vigente) {
          setEventos(
            lista.filter((evento) => ["activo", "publicado"].includes(evento.estado)),
          );
        }
      },
      (errorCarga) => {
        if (vigente) setError(errorCarga.message);
      },
    );
    return () => {
      vigente = false;
      dejarDeEscuchar();
    };
  }, []);

  useEffect(() => {
    if (!user?.uid) return;

    let vigente = true;
    const dejarDeEscuchar = escucharReservasUsuario(
      user.uid,
      (reservas) => {
        if (vigente) {
          setReservasUsuario({
            usuarioId: user.uid,
            eventos: new Set(reservas.map((reserva) => reserva.eventoId)),
          });
        }
      },
      (errorCarga) => {
        if (vigente) setError(errorCarga.message);
      },
    );

    return () => {
      vigente = false;
      dejarDeEscuchar();
    };
  }, [user?.uid]);

  const eventosReservados =
    reservasUsuario.usuarioId === user?.uid ? reservasUsuario.eventos : new Set();

  async function reservar(evento) {
    if (!user?.uid) {
      setError("Inicia sesión como visitante para reservar.");
      return;
    }
    if (eventosReservados.has(evento.id)) {
      setError("Ya reservaste un boleto para este evento.");
      return;
    }
    setReservando(evento.id);
    setError("");
    setMensaje("");
    try {
      await crearBoleto({ evento, usuarioId: user.uid });
      setReservasUsuario((reservas) => ({
        usuarioId: user.uid,
        eventos: new Set(
          reservas.usuarioId === user.uid ? reservas.eventos : [],
        ).add(evento.id),
      }));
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
                disabled={
                  reservando === evento.id ||
                  eventosReservados.has(evento.id) ||
                  !contadorBoletosValido(evento) ||
                  aforoCompleto(evento)
                }
                className="mt-4 w-full cursor-pointer rounded-lg border-0 bg-[#1f1a2b] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#3a2d54] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {reservando === evento.id
                  ? "Generando..."
                  : eventosReservados.has(evento.id)
                    ? "Ya reservaste este evento"
                    : aforoCompleto(evento)
                      ? "Aforo completo"
                      : contadorBoletosValido(evento)
                        ? "Reservar boleto"
                        : "Reservas no disponibles"}
              </button>
              {aforoCompleto(evento) && (
                <p className="mt-2 text-center text-xs font-medium text-[#a12e29]">
                  Ya no hay lugares disponibles para este evento.
                </p>
              )}
              {!contadorBoletosValido(evento) && (
                <p className="mt-2 text-center text-xs font-medium text-[#a12e29]">
                  El administrador debe inicializar el control de boletos.
                </p>
              )}
              {eventosReservados.has(evento.id) && (
                <p className="mt-2 text-center text-xs font-medium text-[#716b78]">
                  Solo se permite un boleto por visitante para cada evento.
                </p>
              )}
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