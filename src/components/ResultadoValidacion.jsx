export default function ResultadoValidacion({ resultado }) {
  if (!resultado) return null;
  return (
    <div role="status" className={resultado.autorizado
      ? "mb-6 flex items-center gap-2.5 rounded-lg border border-amber-800 bg-amber-950/50 px-[18px] py-3.5 text-sm text-amber-200"
      : "mb-5 rounded-lg bg-red-950/50 px-4 py-3 text-red-200"
    }>
      <strong>{resultado.autorizado ? "Acceso autorizado" : "Acceso rechazado"}</strong>
      {!resultado.autorizado && resultado.motivo && <span>{resultado.motivo}</span>}
    </div>
  );
}
