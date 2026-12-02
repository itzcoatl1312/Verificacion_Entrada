import { useEffect, useRef, useState } from "react";
import ResultadoValidacion from "../components/ResultadoValidacion";
import { useAuth } from "../hooks/useAuth";
import { useEventos } from "../hooks/useEventos";
import { validarCodigo } from "../services/validaciones";

export default function Validador() {
  const { user } = useAuth();
  const { eventos, cargando: cargandoEventos, error: errorEventos } = useEventos();
  const eventosActivos = eventos.filter((evento) => evento.estado === "activo");
  const [eventoId, setEventoId] = useState("");
  const eventoIdSeleccionado = eventosActivos.some((evento) => evento.id === eventoId)
    ? eventoId
    : eventosActivos[0]?.id || "";
  const [codigo, setCodigo] = useState("");
  const [resultado, setResultado] = useState(null);
  const [errorCamara, setErrorCamara] = useState("");
  const [validando, setValidando] = useState(false);
  const [escaneando, setEscaneando] = useState(false);
  const videoRef = useRef(null);
  const controlesCamaraRef = useRef(null);
  const sesionEscanerRef = useRef(0);
  const validandoRef = useRef(false);

  useEffect(() => () => {
    sesionEscanerRef.current += 1;
    controlesCamaraRef.current?.stop();
  }, []);

  async function validarToken(token) {
    if (validandoRef.current) return;
    validandoRef.current = true;
    setValidando(true);
    try {
      setResultado(await validarCodigo(token, user?.uid, eventoIdSeleccionado));
    } catch (errorValidacion) {
      setResultado({
        autorizado: false,
        motivo: errorValidacion.message || "No fue posible validar el código.",
      });
    } finally {
      validandoRef.current = false;
      setValidando(false);
    }
  }

  function detenerEscaneo() {
    sesionEscanerRef.current += 1;
    controlesCamaraRef.current?.stop();
    controlesCamaraRef.current = null;
    setEscaneando(false);
  }

  async function iniciarEscaneo() {
    if (!window.isSecureContext) {
      setErrorCamara("La cámara requiere una conexión HTTPS o abrir la aplicación en localhost.");
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setErrorCamara("Este navegador no permite acceder a la cámara.");
      return;
    }

    setErrorCamara("");
    setResultado(null);
    setEscaneando(true);
    const sesion = sesionEscanerRef.current + 1;
    sesionEscanerRef.current = sesion;

    try {
      const { BrowserQRCodeReader } = await import("@zxing/browser");
      const lector = new BrowserQRCodeReader();
      const controles = await lector.decodeFromVideoDevice(
        undefined,
        videoRef.current,
        (resultadoQr) => {
          if (!resultadoQr || sesionEscanerRef.current !== sesion) return;
          const token = resultadoQr.getText().trim();
          if (!token) return;
          detenerEscaneo();
          setCodigo(token);
          void validarToken(token);
        },
      );

      if (sesionEscanerRef.current !== sesion) {
        controles.stop();
        return;
      }
      controlesCamaraRef.current = controles;
    } catch (error) {
      if (sesionEscanerRef.current !== sesion) return;
      setEscaneando(false);
      if (error.name === "NotAllowedError" || error.name === "PermissionDeniedError") {
        setErrorCamara("No se permitió el acceso a la cámara. Habilítalo en los permisos del navegador.");
      } else if (error.name === "NotFoundException" || error.name === "NotFoundError") {
        setErrorCamara("No se encontró una cámara disponible en este dispositivo.");
      } else {
        setErrorCamara(error.message || "No se pudo iniciar la cámara.");
      }
    }
  }

  async function validarManual(event) {
    event.preventDefault();
    setErrorCamara("");
    await validarToken(codigo.trim());
  }

  return (
    <main className="mx-auto w-full max-w-[852px] px-4 py-8">
      <header className="mb-7 border-b border-line pb-4">
        <span className="mb-2 inline-block rounded-sm bg-accent px-2 py-1 text-[11px] font-bold tracking-wider text-accent-ink uppercase">Control de acceso</span>
        <h1 className="my-2 text-[26px] text-ink">Validar código QR</h1>
        <p className="m-0 text-sm text-muted">
          Abre la cámara para escanear el boleto o ingresa el código manualmente.
        </p>
      </header>
      <section className="grid gap-4 rounded-md border border-line bg-surface p-6 shadow-sm max-[480px]:p-[18px]">
        <div className="grid gap-1.5">
          <label className="mb-1.5 block text-[13px] font-semibold text-ink" htmlFor="eventoValidacion">Evento a validar</label>
          <select
            id="eventoValidacion"
            value={eventoIdSeleccionado}
            onChange={(event) => setEventoId(event.target.value)}
            disabled={cargandoEventos || eventosActivos.length === 0}
            className="min-h-[42px] w-full rounded border border-line bg-surface px-3 py-2.5 text-sm text-ink focus:border-accent-dark focus:outline-2 focus:outline-accent-dark disabled:cursor-not-allowed disabled:bg-paper"
            required
          >
            <option value="">
              {cargandoEventos ? "Cargando eventos..." : "Selecciona un evento"}
            </option>
            {eventosActivos.map((evento) => (
              <option key={evento.id} value={evento.id}>{evento.nombre}</option>
            ))}
          </select>
        </div>
        {errorEventos && <div role="alert" className="rounded-lg bg-red-950/50 px-4 py-3 text-red-200">{errorEventos}</div>}
        {!cargandoEventos && eventosActivos.length === 0 && (
          <p className="p-10 text-center text-muted">No hay eventos activos para validar.</p>
        )}
        <div className="mb-5 grid justify-items-start gap-3">
          <button
            type="button"
            onClick={escaneando ? detenerEscaneo : iniciarEscaneo}
            disabled={validando || !eventoIdSeleccionado}
            className="rounded border border-magenta bg-magenta px-4 py-2.5 font-bold tracking-wide text-white uppercase transition-colors hover:border-magenta-dark hover:bg-magenta-dark disabled:cursor-not-allowed disabled:opacity-50"
          >
            {escaneando ? "Detener cámara" : "Validar con cámara"}
          </button>
          {escaneando && <p className="text-sm text-muted">Apunta la cámara al código QR del boleto.</p>}
        </div>

        <div className={`relative grid min-h-[220px] place-items-center overflow-hidden rounded-xl border border-dashed bg-paper ${
          escaneando ? "border-solid border-accent-dark" : "border-line"
        }`}>
          <video ref={videoRef} className="block max-h-[65vh] w-full object-cover" muted playsInline />
          {!escaneando && <p className="absolute m-0 p-5 text-center text-muted">La vista de cámara aparecerá aquí.</p>}
        </div>

        {errorCamara && <div role="alert" className="rounded-lg bg-red-950/50 px-4 py-3 text-red-200">{errorCamara}</div>}

        <form onSubmit={validarManual} className="mt-2 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div className="grid gap-1.5 sm:col-span-2">
            <label className="mb-1.5 block text-[13px] font-semibold text-ink" htmlFor="codigoQr">Código QR manual</label>
            <input
              id="codigoQr"
              value={codigo}
              onChange={(event) => setCodigo(event.target.value)}
              required
              disabled={!eventoIdSeleccionado}
              className="min-h-[42px] w-full rounded border border-line bg-surface px-3 py-2.5 text-sm text-ink focus:border-accent-dark focus:outline-2 focus:outline-accent-dark disabled:cursor-not-allowed disabled:bg-paper"
            />
          </div>
          <div className="flex flex-wrap gap-2.5 sm:col-span-2">
            <button
              type="submit"
              disabled={validando || escaneando || !eventoIdSeleccionado}
              className="rounded border border-line bg-surface px-4 py-2.5 font-bold tracking-wide text-ink uppercase transition-colors hover:bg-paper disabled:cursor-not-allowed disabled:opacity-50"
            >
              {validando ? "Validando..." : "Validar código manual"}
            </button>
          </div>
        </form>

        {resultado && <ResultadoValidacion resultado={resultado} />}
      </section>
    </main>
  );
}
