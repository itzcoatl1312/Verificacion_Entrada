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
        () => {
          // Errores de frame sin QR se ignoran mientras busca código
        }
      );
    } catch (err) {
      setEscaneando(false);
      setErrorCamara(
        err?.message ||
          "No se pudo acceder a la cámara. Revisa los permisos del navegador y que estés en HTTPS o localhost."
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
    } catch {
      // Evita errores si ya se había detenido
    }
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
    <main className="crear-evento-page">
      <header className="crear-evento-header">
        <span className="crear-evento-eyebrow">Control de acceso</span>
        <h1 className="crear-evento-title">Validar código QR</h1>
        <p className="crear-evento-description">
          Escanea el QR con la cámara o ingresa el token manualmente.
        </p>
      </header>

      <section className="formulario-evento">
        <div className="formulario-evento__campo formulario-evento__campo--completo">
          <label className="formulario-evento__etiqueta" htmlFor="eventoAcceso">
            Evento al que se dará acceso
          </label>
          <select
            id="eventoAcceso"
            value={eventoSeleccionado}
            onChange={cambiarEvento}
            disabled={escaneando || validando || cargandoEventos}
            required
            className="formulario-evento__control"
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
        {error && <p role="alert">{error}</p>}

        <div className="formulario-evento__acciones">
          {!escaneando ? (
            <button
              type="button"
              onClick={iniciarCamara}
              disabled={validando || cargandoEventos || !eventoSeleccionado}
              className="formulario-evento__boton formulario-evento__boton--publicar"
            >
              Abrir cámara para escanear
            </button>
          ) : (
            <button
              type="button"
              onClick={detenerCamara}
              className="formulario-evento__boton"
            >
              Detener cámara
            </button>
          )}
        </div>

        {errorCamara && (
          <p role="alert">{errorCamara}</p>
        )}

        <div
          id={lectorId}
          style={{
            width: "100%",
            maxWidth: "360px",
            margin: "1rem auto",
            display: escaneando ? "block" : "none",
          }}
        />

        <form onSubmit={validar} className="formulario-evento__grid">
          <div className="formulario-evento__campo formulario-evento__campo--completo">
            <label className="formulario-evento__etiqueta" htmlFor="codigoQr">
              Código QR
            </label>
            <input
              id="codigoQr"
              value={codigo}
              onChange={(event) => setCodigo(event.target.value)}
              required
              className="formulario-evento__control"
            />
          </div>
          <div className="formulario-evento__acciones">
            <button
              disabled={validando || cargandoEventos || !eventoSeleccionado}
              className="formulario-evento__boton formulario-evento__boton--publicar"
            >
              {validando ? "Validando..." : "Validar acceso"}
            </button>
          </div>
        </form>

        {resultado && <ResultadoValidacion resultado={resultado} />}
      </section>
    </main>
  );
}