import { useEffect, useRef, useState } from "react";
import jsQR from "jsqr";

/**
 * Escáner de códigos QR con la cámara del dispositivo.
 * Llama a onCodigo(texto) una sola vez al leer un código y se detiene.
 * Requiere HTTPS o localhost para acceder a la cámara.
 */
export default function EscanerQR({ onCodigo, deshabilitado = false }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const frameRef = useRef(0);
  const onCodigoRef = useRef(onCodigo);
  const [activo, setActivo] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    onCodigoRef.current = onCodigo;
  }, [onCodigo]);

  function detener() {
    cancelAnimationFrame(frameRef.current);
    streamRef.current?.getTracks().forEach((pista) => pista.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setActivo(false);
  }

  function leerFrame() {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    if (video.readyState === video.HAVE_ENOUGH_DATA && video.videoWidth > 0) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const contexto = canvas.getContext("2d", { willReadFrequently: true });
      contexto.drawImage(video, 0, 0, canvas.width, canvas.height);
      const imagen = contexto.getImageData(0, 0, canvas.width, canvas.height);
      const codigo = jsQR(imagen.data, imagen.width, imagen.height, { inversionAttempts: "dontInvert" });
      if (codigo?.data) {
        detener();
        onCodigoRef.current(codigo.data);
        return;
      }
    }
    frameRef.current = requestAnimationFrame(leerFrame);
  }

  async function iniciar() {
    setError("");
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("Este navegador no permite usar la cámara (se requiere HTTPS o localhost).");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      });
      streamRef.current = stream;
      setActivo(true);
    } catch (errorCamara) {
      const denegado = errorCamara?.name === "NotAllowedError";
      setError(denegado ? "Permiso de cámara denegado. Habilítalo en el navegador o ingresa el código manualmente." : "No se pudo acceder a la cámara.");
    }
  }

  // Conecta el stream al <video> cuando éste ya está en el DOM.
  useEffect(() => {
    if (!activo || !videoRef.current || !streamRef.current) return;
    const video = videoRef.current;
    video.srcObject = streamRef.current;
    video.play().then(() => {
      frameRef.current = requestAnimationFrame(leerFrame);
    }).catch(() => setError("No se pudo iniciar el video de la cámara."));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activo]);

  // Libera la cámara al desmontar.
  useEffect(() => () => {
    cancelAnimationFrame(frameRef.current);
    streamRef.current?.getTracks().forEach((pista) => pista.stop());
  }, []);

  return (
    <div className="escaner-qr">
      {error && <div role="alert" className="catalogo-error">{error}</div>}
      {activo && (
        <div className="escaner-qr__visor">
          <video ref={videoRef} muted playsInline className="escaner-qr__video" />
          <div className="escaner-qr__marco" aria-hidden="true" />
        </div>
      )}
      <canvas ref={canvasRef} hidden />
      <button
        type="button"
        onClick={activo ? detener : iniciar}
        disabled={deshabilitado}
        className="formulario-evento__boton formulario-evento__boton--borrador"
      >
        {activo ? "Detener cámara" : "Escanear con cámara"}
      </button>
    </div>
  );
}
