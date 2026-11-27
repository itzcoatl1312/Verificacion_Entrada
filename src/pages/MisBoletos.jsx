import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { escucharBoletosUsuario } from "../services/boletos";
import { escucharEventosPublicos } from "../services/eventos";
import { useAuth } from "../hooks/useAuth";

export default function MisBoletos() {
  const { user } = useAuth();
  const [boletos, setBoletos] = useState([]);
  const [eventos, setEventos] = useState([]);
  const [error, setError] = useState("");
  const [verAnteriores, setVerAnteriores] = useState(false);
  const [boletoSeleccionadoId, setBoletoSeleccionadoId] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    if (!user?.uid) {
      setBoletos([]);
      setEventos([]);
      setCargando(false);
      return;
    }

    let vigente = true;
    let boletosListos = false;
    let eventosListos = false;
    setError("");
    setCargando(true);

    const actualizarCarga = () => {
      if (boletosListos && eventosListos) setCargando(false);
    };

    const manejarError = (errorCarga) => {
      if (!vigente) return;
      setError(errorCarga.message);
      setCargando(false);
    };

    const dejarDeEscucharBoletos = escucharBoletosUsuario(
      user.uid,
      (lista) => {
        if (!vigente) return;
        setBoletos(lista);
        boletosListos = true;
        actualizarCarga();
      },
      manejarError,
    );

    const dejarDeEscucharEventos = escucharEventosPublicos(
      (lista) => {
        if (!vigente) return;
        setEventos(lista);
        eventosListos = true;
        actualizarCarga();
      },
      manejarError,
    );

    return () => {
      vigente = false;
      dejarDeEscucharBoletos();
      dejarDeEscucharEventos();
    };
  }, [user?.uid]);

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

  const estadosEventos = new Map(eventos.map((evento) => [evento.id, evento.estado]));
  const boletosVisibles = boletos.filter((boleto) =>
    boleto.estado === "vigente"
    && estadosEventos.has(boleto.eventoId)
    && estadosEventos.get(boleto.eventoId) !== "cancelado"
  );
  const boletosAnteriores = boletos.filter((b) => b.estado !== "vigente");
  const boletoAmpliado = boletos.find((b) => b.id === boletoSeleccionadoId) || null;

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <header className="mb-6">
        <span className="inline-block rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold tracking-wide text-slate-700 uppercase">
          Visitante
        </span>
        <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
          Mis boletos
        </h1>
      </header>

      {error && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
        >
          {error}
        </div>
      )}

      {!user?.uid && (
        <p className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600">
          Inicia sesión para consultar tus boletos.
        </p>
      )}

      {user?.uid && cargando && (
        <p className="mt-4 text-sm text-slate-600">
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
                className="cursor-pointer rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-slate-300 hover:shadow-md focus:ring-2 focus:ring-slate-900 focus:outline-none"
              >
                <div className="flex flex-col items-center gap-3 text-center">
                  <span className="inline-block rounded-full bg-emerald-100 px-3 py-0.5 text-xs font-semibold text-emerald-800">
                    {boleto.estado}
                  </span>

                  <h2 className="text-lg font-bold text-slate-900">
                    {boleto.eventoNombre}
                  </h2>

                  <div className="rounded-xl border border-slate-100 bg-white p-3">
                    <QRCodeSVG value={boleto.token} size={180} />
                  </div>

                  <p className="text-xs text-slate-500">
                    Toca el boleto para ampliar el código en el punto de acceso.
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {user?.uid && !cargando && boletosVisibles.length === 0 && boletosAnteriores.length > 0 && (
        <p className="mt-4 text-sm text-slate-600">
          No tienes boletos vigentes por ahora.
        </p>
      )}

      {user?.uid && !cargando && boletos.length === 0 && !error && (
        <p className="mt-4 text-sm text-slate-600">
          No tienes boletos registrados.
        </p>
      )}

      {boletosAnteriores.length > 0 && (
        <section
          aria-label="Pases anteriores"
          className="mt-8 border-t border-slate-200 pt-5"
        >
          <button
            type="button"
            onClick={() => setVerAnteriores((prev) => !prev)}
            aria-expanded={verAnteriores}
            className="flex w-full max-w-sm cursor-pointer items-center justify-between rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50"
          >
            <span>Ver pases anteriores ({boletosAnteriores.length})</span>
            <span className="text-xs font-medium text-slate-500">
              {verAnteriores ? "Ocultar" : "Mostrar"}
            </span>
          </button>

          {verAnteriores && (
            <div className="mt-4 grid grid-cols-1 gap-5 opacity-75 sm:grid-cols-2 lg:grid-cols-3">
              {boletosAnteriores.map((boleto) => (
                <article
                  key={boleto.id}
                  className="rounded-2xl border border-slate-200 bg-slate-50 p-5"
                >
                  <div className="flex flex-col items-center gap-3 text-center">
                    <span className="inline-block rounded-full bg-red-100 px-3 py-0.5 text-xs font-semibold text-red-800">
                      {boleto.estado}
                    </span>

                    <h2 className="text-lg font-bold text-slate-800">
                      {boleto.eventoNombre}
                    </h2>

                    <div className="rounded-xl border border-slate-200 bg-white p-2.5">
                      <QRCodeSVG value={boleto.token} size={140} />
                    </div>

                    <p className="text-xs text-slate-500">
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-5"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex w-full max-w-sm flex-col items-center gap-4 rounded-2xl bg-white p-6 text-center text-slate-900 shadow-2xl"
          >
            <span
              className={`inline-block rounded-full px-3 py-0.5 text-xs font-semibold ${
                boletoAmpliado.estado === "vigente"
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-red-100 text-red-800"
              }`}
            >
              {boletoAmpliado.estado}
            </span>

            <h2 className="text-xl font-bold text-slate-900">
              {boletoAmpliado.eventoNombre}
            </h2>

            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <QRCodeSVG value={boletoAmpliado.token} size={260} />
            </div>

            <p className="text-sm text-slate-600">
              {boletoAmpliado.estado === "vigente"
                ? "Muestra este código al personal de acceso."
                : "Este boleto ya fue utilizado."}
            </p>

            <button
              type="button"
              onClick={() => setBoletoSeleccionadoId(null)}
              className="mt-1 w-full cursor-pointer rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
            >
              Cerrar
            </button>
          </div>
        </div>
      )}
    </main>
  );
}