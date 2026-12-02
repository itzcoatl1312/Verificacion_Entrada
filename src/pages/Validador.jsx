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
        () => {},
      );
    } catch (err) {
      setEscaneando(false);
      setErrorCamara(
        err?.message ||
          "No se pudo acceder a la cámara. Revisa los permisos y que estés en HTTPS o localhost.",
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
    <main className="mx-auto max-w-2xl px-4 py-6">
      <header className="mb-6">
        <span className="inline-block rounded-md bg-[#e4d9f0] px-2.5 py-1 text-xs font-bold tracking-[0.06em] text-[#68468e] uppercase">
          Control de acceso
        </span>
        <h1 className="mt-2 text-2xl font-bold text-[#30283b] sm:text-3xl">
          Validar código QR
        </h1>
        <p className="mt-1 text-sm text-[#716b78]">
          Escanea el QR con la cámara o ingresa el token manualmente.
        </p>
      </header>

      <section className="rounded-2xl border border-[#cfc4dc] bg-[#f3eef8] p-5 shadow-sm sm:p-6">
        <div className="mb-4">
          <label
            className="mb-1.5 block text-sm font-semibold text-[#40384a]"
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
            className="w-full rounded-lg border border-[#d9d3df] bg-[#f3eef8] px-3.5 py-2.5 text-sm text-[#30283b] focus:border-[#68468e] focus:outline-3 focus:outline-[#68468e]/15 disabled:cursor-not-allowed disabled:bg-[#e9e2f1]"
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
            className="mb-4 rounded-xl bg-[#fff0ef] px-3.5 py-2.5 text-sm font-medium text-[#a12e29]"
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
                className="cursor-pointer rounded-lg border-0 bg-[#1f1a2b] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#3a2d54] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Abrir cámara para escanear
              </button>
            ) : (
              <button
                type="button"
                onClick={detenerCamara}
                className="cursor-pointer rounded-lg border border-[#d9d3df] bg-[#f3eef8] px-4 py-2.5 text-sm font-semibold text-[#30283b] transition-colors hover:bg-[#e4d9f0]/60"
              >
                Detener cámara
              </button>
            )}
          </div>
        )}

        {errorCamara && (
          <p
            role="alert"
            className="mb-4 rounded-xl bg-[#fff0ef] px-3.5 py-2.5 text-sm font-medium text-[#a12e29]"
          >
            {errorCamara}
          </p>
        )}

        <div
          className={`relative mx-auto my-4 w-full max-w-sm overflow-hidden rounded-xl ${
            escaneando ? "block" : "hidden"
          }`}
        >
          <div id={lectorId} className="w-full" />
          {escaneando && <div className="scan-line" aria-hidden="true" />}
        </div>

        {!resultado && (
          <form onSubmit={validar} className="space-y-4">
            <div>
              <label
                className="mb-1.5 block text-sm font-semibold text-[#40384a]"
                htmlFor="codigoQr"
              >
                Código QR
              </label>
              <input
                id="codigoQr"
                value={codigo}
                onChange={(event) => setCodigo(event.target.value)}
                required
                className="w-full rounded-lg border border-[#d9d3df] bg-[#f3eef8] px-3.5 py-2.5 text-sm text-[#30283b] focus:border-[#68468e] focus:outline-3 focus:outline-[#68468e]/15"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={validando || cargandoEventos || !eventoSeleccionado}
                className="cursor-pointer rounded-lg border-0 bg-[#1f1a2b] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#3a2d54] disabled:cursor-not-allowed disabled:opacity-50"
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