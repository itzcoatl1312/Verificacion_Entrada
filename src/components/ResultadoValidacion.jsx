<<<<<<< Updated upstream
﻿export default function ResultadoValidacion({ resultado }) {
  if (!resultado) return null;
  return (
    <div role="status" className={resultado.autorizado ? "catalogo-demo" : "catalogo-error"}>
      <strong>{resultado.autorizado ? "Acceso autorizado" : "Acceso rechazado"}</strong>
      {!resultado.autorizado && resultado.motivo && <span>{resultado.motivo}</span>}
=======
﻿import { useEffect } from "react";

export default function ResultadoValidacion({ resultado, onSiguiente }) {
  const autorizado = Boolean(resultado?.autorizado);

  useEffect(() => {
    if (!resultado || typeof navigator === "undefined" || !navigator.vibrate) return;
    navigator.vibrate(autorizado ? 120 : [100, 60, 100, 60, 100]);
  }, [resultado, autorizado]);

  if (!resultado) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`${autorizado ? "anim-pop" : "anim-shake"} mt-4 flex flex-col gap-2 rounded-2xl border-2 p-4 ${
        autorizado
          ? "border-emerald-600 bg-emerald-100 text-emerald-950"
          : "border-red-600 bg-red-100 text-red-950"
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

      <div className="flex items-center gap-3">
        <svg
          viewBox="0 0 52 52"
          className="h-12 w-12 shrink-0"
          fill="none"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle
            pathLength="100"
            cx="26"
            cy="26"
            r="23"
            className={`anim-trazo ${autorizado ? "stroke-emerald-600" : "stroke-red-600"}`}
          />
          {autorizado ? (
            <path pathLength="100" d="M15 27l8 8 14-16" className="anim-trazo stroke-emerald-600" style={{ animationDelay: "0.3s" }} />
          ) : (
            <path pathLength="100" d="M18 18l16 16M34 18L18 34" className="anim-trazo stroke-red-600" style={{ animationDelay: "0.3s" }} />
          )}
        </svg>
        <strong className="font-display text-xl leading-tight font-bold">
          {autorizado ? "Puede pasar" : "No puede pasar"}
        </strong>
      </div>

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
>>>>>>> Stashed changes
    </div>
  );
}
