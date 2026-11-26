import { useState } from "react";
import EscanerQR from "../components/EscanerQR";
import ResultadoValidacion from "../components/ResultadoValidacion";
import { validarCodigo } from "../services/validaciones";

export default function Validador() {
  const [codigo, setCodigo] = useState("");
  const [resultado, setResultado] = useState(null);
  const [validando, setValidando] = useState(false);

  async function ejecutarValidacion(token) {
    setValidando(true);
    try {
      setResultado(await validarCodigo(token));
    } catch (errorValidacion) {
      setResultado({ autorizado: false, motivo: errorValidacion.message });
    } finally {
      setValidando(false);
    }
  }

  function validar(event) {
    event.preventDefault();
    ejecutarValidacion(codigo);
  }

  function alEscanear(texto) {
    setCodigo(texto);
    ejecutarValidacion(texto);
  }

  function nuevaLectura() {
    setCodigo("");
    setResultado(null);
  }

  return (
    <main className="crear-evento-page">
      <header className="crear-evento-header">
        <span className="crear-evento-eyebrow">Control de acceso</span>
        <h1 className="crear-evento-title">Validar código QR</h1>
        <p className="crear-evento-description">Ingresa el token leído por el escáner o pegado desde el código QR.</p>
      </header>
      <section className="formulario-evento">
        <div className="formulario-evento__campo formulario-evento__campo--completo">
          <EscanerQR onCodigo={alEscanear} deshabilitado={validando} />
        </div>
        <form onSubmit={validar} className="formulario-evento__grid">
          <div className="formulario-evento__campo formulario-evento__campo--completo">
            <label className="formulario-evento__etiqueta" htmlFor="codigoQr">Código QR</label>
            <input id="codigoQr" value={codigo} onChange={(event) => setCodigo(event.target.value)} required className="formulario-evento__control" />
          </div>
          <div className="formulario-evento__acciones">
            <button disabled={validando} className="formulario-evento__boton formulario-evento__boton--publicar">{validando ? "Validando..." : "Validar acceso"}</button>
          </div>
        </form>
        {resultado && <ResultadoValidacion resultado={resultado} />}
        {resultado && (
          <button type="button" onClick={nuevaLectura} className="formulario-evento__boton formulario-evento__boton--borrador">Nueva lectura</button>
        )}
      </section>
    </main>
  );
}
