import { useEffect, useRef, useState } from "react";
import ResultadoValidacion from "../components/ResultadoValidacion";
import { validarCodigo } from "../services/validaciones";
import "../Validador.css";

export default function Validador() {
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
      setResultado(await validarCodigo(token));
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
    <main className="crear-evento-page">
      <header className="crear-evento-header">
        <span className="crear-evento-eyebrow">Control de acceso</span>
        <h1 className="crear-evento-title">Validar código QR</h1>
        <p className="crear-evento-description">
          Abre la cámara para escanear el boleto o ingresa el código manualmente.
        </p>
      </header>
      <section className="formulario-evento">
        <div className="qr-scanner__acciones">
          <button
            type="button"
            onClick={escaneando ? detenerEscaneo : iniciarEscaneo}
            disabled={validando}
            className="formulario-evento__boton formulario-evento__boton--publicar"
          >
            {escaneando ? "Detener cámara" : "Validar con cámara"}
          </button>
          {escaneando && <p className="qr-scanner__ayuda">Apunta la cámara al código QR del boleto.</p>}
        </div>

        <div className={`qr-scanner__marco${escaneando ? " qr-scanner__marco--activo" : ""}`}>
          <video ref={videoRef} className="qr-scanner__video" muted playsInline />
          {!escaneando && <p className="qr-scanner__placeholder">La vista de cámara aparecerá aquí.</p>}
        </div>

        {errorCamara && <div role="alert" className="catalogo-error">{errorCamara}</div>}

        <form onSubmit={validarManual} className="formulario-evento__grid qr-scanner__manual">
          <div className="formulario-evento__campo formulario-evento__campo--completo">
            <label className="formulario-evento__etiqueta" htmlFor="codigoQr">Código QR manual</label>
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
              type="submit"
              disabled={validando || escaneando}
              className="formulario-evento__boton formulario-evento__boton--borrador"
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
