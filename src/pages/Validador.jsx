import { useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import ResultadoValidacion from "../components/ResultadoValidacion";
import { validarCodigo } from "../services/validaciones";

export default function Validador() {
  const [codigo, setCodigo] = useState("");
  const [resultado, setResultado] = useState(null);
  const [validando, setValidando] = useState(false);
  const [escaneando, setEscaneando] = useState(false);
  const [errorCamara, setErrorCamara] = useState("");

  const scannerRef = useRef(null);
  const lectorId = "lector-qr-camara";
  const procesandoLecturaRef = useRef(false);

  async function ejecutarValidacion(valorCrudo) {
    const token = (valorCrudo ?? "").trim();
    if (!token) return;

    setValidando(true);
    try {
      const res = await validarCodigo(token);
      setResultado(res);
    } catch (errorValidacion) {
      setResultado({ autorizado: false, motivo: errorValidacion.message });
    } finally {
      setValidando(false);
    }
  }

  async function iniciarCamara() {
    setErrorCamara("");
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
        {!resultado && (
          <div className="formulario-evento__acciones">
            {!escaneando ? (
              <button
                type="button"
                onClick={iniciarCamara}
                disabled={validando}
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
        )}

        {errorCamara && <p role="alert">{errorCamara}</p>}

        <div
          id={lectorId}
          style={{
            width: "100%",
            maxWidth: "360px",
            margin: "1rem auto",
            display: escaneando ? "block" : "none",
          }}
        />

        {!resultado && (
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
                disabled={validando}
                className="formulario-evento__boton formulario-evento__boton--publicar"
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