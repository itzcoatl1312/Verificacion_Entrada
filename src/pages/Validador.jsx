import { useState } from "react";
import ResultadoValidacion from "../components/ResultadoValidacion";
import { validarCodigo } from "../services/validaciones";

export default function Validador() {
  const [codigo, setCodigo] = useState("");
  const [resultado, setResultado] = useState(null);
  const [validando, setValidando] = useState(false);

  async function validar(event) {
    event.preventDefault();
    setValidando(true);
    try {
      setResultado(await validarCodigo(codigo));
    } catch (errorValidacion) {
      setResultado({ autorizado: false, motivo: errorValidacion.message });
    } finally {
      setValidando(false);
    }
  }

  return (
    <main className="crear-evento-page">
      <header className="crear-evento-header">
        <span className="crear-evento-eyebrow">Control de acceso</span>
        <h1 className="crear-evento-title">Validar código QR</h1>
        <p className="crear-evento-description">Ingresa el token leído por el escáner o pegado desde el código QR.</p>
      </header>
      <section className="formulario-evento">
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
      </section>
    </main>
  );
}
