export default function ResultadoValidacion({ resultado, onSiguiente }) {
  if (!resultado) return null;

  const autorizado = Boolean(resultado.autorizado);

  return (
    <div
      role="status"
      aria-live="polite"
      className={`mt-4 flex flex-col gap-2 rounded-2xl border-2 p-4 ${
        autorizado
          ? "border-emerald-500/70 bg-emerald-950/60 text-emerald-100"
          : "border-red-500/70 bg-red-950/60 text-red-100"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold tracking-wider text-white uppercase ${
            autorizado ? "bg-emerald-600" : "bg-red-600"
          }`}
        >
          {autorizado ? "Autorizado" : "Rechazado"}
        </span>

        {resultado.boleto?.eventoNombre && (
          <span className="text-sm font-semibold">
            {resultado.boleto.eventoNombre}
          </span>
        )}
      </div>

      <strong className="text-xl leading-tight font-bold">
        {autorizado ? "Puede pasar" : "No puede pasar"}
      </strong>

      {!autorizado && resultado.motivo && (
        <p className="text-sm font-medium">
          Motivo: {resultado.motivo}
        </p>
      )}

      {onSiguiente && (
        <button
          type="button"
          onClick={onSiguiente}
          className={`mt-1 cursor-pointer self-start rounded-lg px-4 py-2 text-sm font-semibold text-white transition-colors ${
            autorizado
              ? "bg-emerald-700 hover:bg-emerald-800"
              : "bg-red-700 hover:bg-red-800"
          }`}
        >
          Escanear siguiente
        </button>
      )}
    </div>
  );
}