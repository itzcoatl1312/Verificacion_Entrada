export default function ResultadoValidacion({ resultado }) {
  if (!resultado) return null;
  return (
    <div role="status" className={resultado.autorizado ? "catalogo-demo" : "catalogo-error"}>
      <strong>{resultado.autorizado ? "Acceso autorizado" : "Acceso rechazado"}</strong>
      {!resultado.autorizado && resultado.motivo && <span>{resultado.motivo}</span>}
    </div>
  );
}
