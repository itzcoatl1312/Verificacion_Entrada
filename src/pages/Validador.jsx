import { useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import ResultadoValidacion from "../components/ResultadoValidacion";
import { cargarEventosDisponibles } from "../services/eventos";
import { validarCodigo } from "../services/validaciones";

export default function Validador() {
  const [eventos, setEventos] = useState([]);
  const [eventoSeleccionado, setEventoSeleccionado] = useState("");
  const [codigo, setCodigo] = useState("");
  const [resultado, setResultado] = useState(null);
  const [validando, setValidando] = useState(false);
  const [escaneando, setEscaneando] = useState(false);
  const [errorCamara, setErrorCamara] = useState("");
  const [error, setError] = useState("");
  const [cargandoEventos, setCargandoEventos] = useState(true);

  const scannerRef = useRef(null);
  const lectorId = "lector-qr-camara";
  const procesandoLecturaRef = useRef(false);

  useEffect(() => {
    let vigente = true;
    cargarEventosDisponibles()
      .then((lista) => {
        if (vigente) setEventos(lista);
      })
      .catch((errorCarga) => {
        if (vigente) setError(errorCarga.message || "No fue posible cargar los eventos.");
      })
      .finally(() => {
        if (vigente) setCargandoEventos(false);
      });
    return () => {
      vigente = false;
    };
  }, []);

  async function ejecutarValidacion(valorCrudo) {
    const token = (valorCrudo ?? "").trim();
    if (!token) return;

    const evento = eventos.find((item) => item.id === eventoSeleccionado);
    if (!evento) {
      setError("Selecciona el evento al que se dará acceso.");
      return;
    }

    setError("");
    setValidando(true);
    try {
      const res = await validarCodigo(token, {
        id: evento.id,
        nombre: evento.nombre,
      });
      setResultado(res);
    } catch (errorValidacion) {
      setResultado({ autorizado: false, motivo: errorValidacion.message });
    } finally {
      setValidando(false);
    }
  }

  async function iniciarCamara() {
    setErrorCamara("");
    setError("");
    setResultado(null);
    procesandoLecturaRef.current = false;

    try {
      const html5Qr = new Html5Qrcode(lectorId);
      scannerRef.current = html5Qr;
      setEscaneando(true);

      await html5Qr.start(
        { facingMode: "environment" },
        {
          fps: 10,
          qrbox: { width: 240, height: 240 },
        },
        async (decodedText) => {
          if (procesandoLecturaRef.current) return;
          procesandoLecturaRef.current = true;

          setCodigo(decodedText);
          await detenerCamara();
          await ejecutarValidacion(decodedText);
        },
        () => {}
      );
    } catch (err) {
      setEscaneando(false);
      setErrorCamara(
        err?.message ||
          "No se pudo acceder a la cámara. Revisa los permisos y que estés en HTTPS o localhost."
      );
    }
  }

  async function detenerCamara() {
    const instancia = scannerRef.current;
    scannerRef.current = null;
    setEscaneando(false);

    if (!instancia) return;
    try {
      if (instancia.isScanning) {
        await instancia.stop();
      }
      await instancia.clear();
    } catch {}
  }

  async function prepararSiguienteEscaneo() {
    setCodigo("");
    setResultado(null);
    setErrorCamara("");
    await iniciarCamara();
  }

  useEffect(() => {
    return () => {
      detenerCamara();
    };
  }, []);

  async function validar(event) {
    event.preventDefault();
    await detenerCamara();
    await ejecutarValidacion(codigo);
  }

  function cambiarEvento(event) {
    setEventoSeleccionado(event.target.value);
    setCodigo("");
    setResultado(null);
    setError("");
    procesandoLecturaRef.current = false;
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <header className="mb-6">
        <span className="inline-block rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold tracking-wide text-slate-700 uppercase">
          Control de acceso
        </span>
        <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
          Validar código QR
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Escanea el QR con la cámara o ingresa el token manualmente.
        </p>
      </header>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="mb-4">
          <label
            className="mb-1.5 block text-sm font-medium text-slate-800"
            htmlFor="eventoAcceso"
          >
            Evento al que se dará acceso
          </label>
          <select
            id="eventoAcceso"
            value={eventoSeleccionado}
            onChange={cambiarEvento}
            disabled={escaneando || validando || cargandoEventos}
            required
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100"
          >
            <option value="">
              {cargandoEventos ? "Cargando eventos..." : "Selecciona un evento"}
            </option>
            {eventos.map((evento) => (
              <option key={evento.id} value={evento.id}>
                {evento.nombre}
              </option>
            ))}
          </select>
        </div>

        {error && (
          <p
            role="alert"
            className="mb-4 rounded-lg border border-red-300 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-800"
          >
            {error}
          </p>
        )}

        {!resultado && (
          <div className="mb-5 flex flex-wrap gap-3">
            {!escaneando ? (
              <button
                type="button"
                onClick={iniciarCamara}
                disabled={validando || cargandoEventos || !eventoSeleccionado}
                className="rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
              >
                Abrir cámara para escanear
              </button>
            ) : (
              <button
                type="button"
                onClick={detenerCamara}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100 cursor-pointer"
              >
                Detener cámara
              </button>
            )}
          </div>
        )}

        {errorCamara && (
          <p
            role="alert"
            className="mb-4 rounded-lg border border-red-300 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-800"
          >
            {errorCamara}
          </p>
        )}

        <div
          id={lectorId}
          className={`mx-auto my-4 w-full max-w-sm overflow-hidden rounded-xl ${
            escaneando ? "block" : "hidden"
          }`}
        />

        {!resultado && (
          <form onSubmit={validar} className="space-y-4">
            <div>
              <label
                className="mb-1.5 block text-sm font-medium text-slate-800"
                htmlFor="codigoQr"
              >
                Código QR
              </label>
              <input
                id="codigoQr"
                value={codigo}
                onChange={(event) => setCodigo(event.target.value)}
                required
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
              />
            </div>

            <div className="flex justify-end">
              <button
                disabled={validando || cargandoEventos || !eventoSeleccionado}
                className="rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
              >
                {validando ? "Validando..." : "Validar acceso"}
              </button>
            </div>
          </form>
        )}

        {resultado && (
          <ResultadoValidacion
            resultado={resultado}
            onSiguiente={prepararSiguienteEscaneo}
          />
        )}
      </section>
    </main>
  );
}