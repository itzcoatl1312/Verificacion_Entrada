import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { escucharBoletoUsuario, escucharReservasUsuario } from "../services/boletos";
import { escucharEventosPublicos } from "../services/eventos";
import { useAuth } from "../hooks/useAuth";

export default function MisBoletos() {
  const { user } = useAuth();
  const [datosUsuario, setDatosUsuario] = useState({
    usuarioId: "",
    reservas: [],
    eventos: [],
    error: "",
    cargando: true,
  });
  const [boletosPorUsuario, setBoletosPorUsuario] = useState({
    usuarioId: "",
    lista: [],
  });
  const [verAnteriores, setVerAnteriores] = useState(false);
  const [boletoSeleccionadoId, setBoletoSeleccionadoId] = useState(null);

  const datosActuales =
    datosUsuario.usuarioId === user?.uid
      ? datosUsuario
      : { reservas: [], eventos: [], error: "", cargando: Boolean(user?.uid) };
  const { reservas, eventos, error, cargando } = datosActuales;

  useEffect(() => {
    if (!user?.uid) return;

    let vigente = true;
    let reservasListas = false;
    let eventosListos = false;
    let reservasActuales = [];
    let eventosActuales = [];

    const actualizarDatos = () => {
      if (!vigente) return;
      setDatosUsuario({
        usuarioId: user.uid,
        reservas: reservasActuales,
        eventos: eventosActuales,
        error: "",
        cargando: !(reservasListas && eventosListos),
      });
    };

    const manejarError = (errorCarga) => {
      if (!vigente) return;
      setDatosUsuario({
        usuarioId: user.uid,
        reservas: reservasActuales,
        eventos: eventosActuales,
        error: errorCarga.message,
        cargando: false,
      });
    };

    const dejarDeEscucharReservas = escucharReservasUsuario(
      user.uid,
      (lista) => {
        if (!vigente) return;
        reservasActuales = lista;
        reservasListas = true;
        actualizarDatos();
      },
      manejarError,
    );

    const dejarDeEscucharEventos = escucharEventosPublicos(
      (lista) => {
        if (!vigente) return;
        eventosActuales = lista;
        eventosListos = true;
        actualizarDatos();
      },
      manejarError,
    );

    return () => {
      vigente = false;
      dejarDeEscucharReservas();
      dejarDeEscucharEventos();
    };
  }, [user?.uid]);

  const estadosEventos = new Map(eventos.map((evento) => [evento.id, evento.estado]));
  const boletosActivosKey = reservas
    .filter((reserva) => estadosEventos.get(reserva.eventoId) === "activo")
    .map((reserva) => reserva.boletoId)
    .filter(Boolean)
    .sort()
    .join("|");

  useEffect(() => {
    if (!user?.uid) return;

    const dejarDeEscuchar = boletosActivosKey
      ? boletosActivosKey.split("|").map((boletoId) =>
          escucharBoletoUsuario(
            boletoId,
            (boleto) => {
              setBoletosPorUsuario((actual) => {
                const lista =
                  actual.usuarioId === user.uid ? actual.lista : [];
                return {
                  usuarioId: user.uid,
                  lista: [
                    ...lista.filter((item) => item.id !== boletoId),
                    ...(boleto ? [boleto] : []),
                  ],
                };
              });
            },
            (errorCarga) =>
              setDatosUsuario((actual) => ({
                usuarioId: user.uid,
                reservas:
                  actual.usuarioId === user.uid ? actual.reservas : [],
                eventos:
                  actual.usuarioId === user.uid ? actual.eventos : [],
                error: errorCarga.message,
                cargando: false,
              })),
          ),
        )
      : [];

    return () => dejarDeEscuchar.forEach((dejarDeEscucharBoleto) => dejarDeEscucharBoleto());
  }, [user?.uid, boletosActivosKey]);

  useEffect(() => {
    if (!boletoSeleccionadoId) return;

    function manejarTecla(event) {
      if (event.key === "Escape") {
        setBoletoSeleccionadoId(null);
      }
    }

    window.addEventListener("keydown", manejarTecla);
    return () => window.removeEventListener("keydown", manejarTecla);
  }, [boletoSeleccionadoId]);

  const boletos =
    boletosPorUsuario.usuarioId === user?.uid ? boletosPorUsuario.lista : [];
  const boletosVisibles = boletos.filter(
    (boleto) =>
      boleto.estado === "vigente" &&
      estadosEventos.has(boleto.eventoId) &&
      estadosEventos.get(boleto.eventoId) === "activo",
  );
  const nombresEventos = new Map(eventos.map((evento) => [evento.id, evento.nombre]));
  const reservasPendientes = reservas
    .filter((reserva) => estadosEventos.get(reserva.eventoId) === "publicado")
    .map((reserva) => ({
      id: reserva.boletoId,
      eventoNombre: nombresEventos.get(reserva.eventoId) || "Evento",
    }));
  const boletosAnteriores = boletos.filter((b) => b.estado !== "vigente");
  const boletoAmpliado =
    boletos.find(
      (boleto) =>
        boleto.id === boletoSeleccionadoId &&
        estadosEventos.get(boleto.eventoId) === "activo",
    ) || null;

  return (
    <main className="mx-auto max-w-[1040px] px-4 py-6">
      <header className="mb-6">
        <span className="inline-block rounded-md bg-[#e4d9f0] px-2.5 py-1 text-xs font-bold tracking-[0.06em] text-[#68468e] uppercase">
          Visitante
        </span>
        <h1 className="mt-2 text-2xl font-bold text-[#30283b] sm:text-3xl">
          Mis boletos
        </h1>
      </header>

      {error && (
        <div
          role="alert"
          className="mb-4 rounded-xl bg-[#fff0ef] px-4 py-3 text-sm font-medium text-[#a12e29]"
        >
          {error}
        </div>
      )}

      {!user?.uid && (
        <p className="rounded-xl border border-[#cfc4dc] bg-[#f3eef8] p-4 text-sm text-[#716b78]">
          Inicia sesión para consultar tus boletos.
        </p>
      )}

      {user?.uid && cargando && (
        <p className="mt-4 rounded-xl border border-[#cfc4dc] bg-[#f3eef8] p-6 text-sm font-medium text-[#68468e]">
          Cargando boletos...
        </p>
      )}

      {user?.uid && !cargando && boletosVisibles.length > 0 && (
        <section aria-label="Boletos vigentes">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {boletosVisibles.map((boleto) => (
              <article
                key={boleto.id}
                onClick={() => setBoletoSeleccionadoId(boleto.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setBoletoSeleccionadoId(boleto.id);
                  }
                }}
                aria-label={`Ampliar código QR para ${boleto.eventoNombre}`}
                className="cursor-pointer rounded-2xl border border-[#cfc4dc] bg-[#f3eef8] p-5 shadow-sm transition hover:border-[#68468e]/40 hover:shadow-md focus:ring-2 focus:ring-[#68468e] focus:outline-none"
              >
                <div className="flex flex-col items-center gap-3 text-center">
                  <span className="inline-block rounded-full bg-emerald-50 px-3 py-0.5 text-xs font-semibold text-emerald-700">
                    {boleto.estado}
                  </span>

                  <h2 className="text-lg font-bold text-[#30283b]">
                    {boleto.eventoNombre}
                  </h2>

                  <div className="rounded-xl border border-[#cfc4dc] bg-[#f3eef8] p-3">
                    <QRCodeSVG value={boleto.token} size={180} />
                  </div>

                  <p className="text-xs text-[#716b78]">
                    Toca el boleto para ampliar el código en el punto de acceso.
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {user?.uid && !cargando && boletosVisibles.length === 0 && boletosAnteriores.length > 0 && (
        <p className="mt-4 rounded-xl border border-[#cfc4dc] bg-[#f3eef8] p-4 text-sm text-[#716b78]">
          No tienes boletos vigentes por ahora.
        </p>
      )}

      {user?.uid && !cargando && reservasPendientes.length > 0 && (
        <section className="mt-4 rounded-xl border border-[#cfc4dc] bg-[#f3eef8] p-4">
          <h2 className="font-semibold text-[#30283b]">Reservas pendientes de activación</h2>
          <p className="mt-1 text-sm text-[#716b78]">
            Tu reserva está guardada. El código QR estará disponible cuando el administrador active el evento o llegue su fecha y hora de inicio.
          </p>
          <ul className="mt-3 list-inside list-disc text-sm text-[#30283b]">
            {reservasPendientes.map((boleto) => (
              <li key={boleto.id}>{boleto.eventoNombre}</li>
            ))}
          </ul>
        </section>
      )}

      {user?.uid && !cargando && reservas.length === 0 && !error && (
        <p className="mt-4 rounded-xl border border-[#cfc4dc] bg-[#f3eef8] p-4 text-sm text-[#716b78]">
          No tienes boletos registrados.
        </p>
      )}

      {boletosAnteriores.length > 0 && (
        <section
          aria-label="Pases anteriores"
          className="mt-8 border-t border-[#cfc4dc] pt-5"
        >
          <button
            type="button"
            onClick={() => setVerAnteriores((prev) => !prev)}
            aria-expanded={verAnteriores}
            className="flex w-full max-w-sm cursor-pointer items-center justify-between rounded-lg border border-[#d9d3df] bg-[#f3eef8] px-4 py-2.5 text-sm font-semibold text-[#30283b] transition-colors hover:bg-[#e4d9f0]/60"
          >
            <span>Ver pases anteriores ({boletosAnteriores.length})</span>
            <span className="text-xs font-medium text-[#716b78]">
              {verAnteriores ? "Ocultar" : "Mostrar"}
            </span>
          </button>

          {verAnteriores && (
            <div className="mt-4 grid grid-cols-1 gap-5 opacity-75 sm:grid-cols-2 lg:grid-cols-3">
              {boletosAnteriores.map((boleto) => (
                <article
                  key={boleto.id}
                  className="anim-card rounded-2xl border border-[#cfc4dc] bg-[#e9e2f1] p-5"
                >
                  <div className="flex flex-col items-center gap-3 text-center">
                    <span className="inline-block rounded-full bg-[#fff0ef] px-3 py-0.5 text-xs font-semibold text-[#a12e29]">
                      {boleto.estado}
                    </span>

                    <h2 className="text-lg font-bold text-[#30283b]">
                      {boleto.eventoNombre}
                    </h2>

                    {estadosEventos.get(boleto.eventoId) === "activo" && (
                      <div className="rounded-xl border border-[#cfc4dc] bg-[#f3eef8] p-2.5">
                        <QRCodeSVG value={boleto.token} size={140} />
                      </div>
                    )}

                    <p className="text-xs text-[#716b78]">
                      Este pase ya no es válido para ingreso.
                    </p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {boletoAmpliado && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Código QR de ${boletoAmpliado.eventoNombre}`}
          onClick={() => setBoletoSeleccionadoId(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-5"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex w-full max-w-sm flex-col items-center gap-4 rounded-2xl border border-[#cfc4dc] bg-[#f3eef8] p-6 text-center text-[#30283b] shadow-2xl"
          >
            <span
              className={`inline-block rounded-full px-3 py-0.5 text-xs font-semibold ${
                boletoAmpliado.estado === "vigente"
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-[#fff0ef] text-[#a12e29]"
              }`}
            >
              {boletoAmpliado.estado}
            </span>

            <h2 className="text-xl font-bold text-[#30283b]">
              {boletoAmpliado.eventoNombre}
            </h2>

            <div className="rounded-xl border border-[#cfc4dc] bg-[#f3eef8] p-4">
              <QRCodeSVG value={boletoAmpliado.token} size={260} />
            </div>

            <p className="text-sm text-[#716b78]">
              {boletoAmpliado.estado === "vigente"
                ? "Muestra este código al personal de acceso."
                : "Este boleto ya fue utilizado."}
            </p>

            <button
              type="button"
              onClick={() => setBoletoSeleccionadoId(null)}
              className="mt-1 w-full cursor-pointer rounded-lg bg-[#1f1a2b] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#3a2d54]"
            >
              Cerrar
            </button>
          </div>
        </div>
      )}
    </main>
  );
}