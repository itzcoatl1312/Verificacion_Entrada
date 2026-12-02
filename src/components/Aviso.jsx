import { useEffect } from "react";

export default function Aviso({ aviso, onCerrar }) {
  useEffect(() => {
    if (!aviso) return undefined;
    const temporizador = setTimeout(onCerrar, 3200);
    return () => clearTimeout(temporizador);
  }, [aviso, onCerrar]);

  if (!aviso) return null;

  return (
    <div
      key={aviso.id}
      role="status"
      aria-live="polite"
      className="anim-toast fixed top-4 left-1/2 z-50 flex max-w-[calc(100%-2rem)] -translate-x-1/2 items-center gap-3 rounded-xl border border-white/10 bg-[#1f1a2b] px-4 py-3 text-sm font-medium text-white shadow-[0_12px_32px_rgb(0_0_0/35%)]"
      style={{ top: "calc(1rem + env(safe-area-inset-top, 0px))" }}
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-[#b79ae0]" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path pathLength="100" className="anim-trazo" d="M5 12.5l4.5 4.5L19 7.5" />
      </svg>
      <span>{aviso.texto}</span>
      <button
        type="button"
        onClick={onCerrar}
        aria-label="Cerrar aviso"
        className="ml-1 cursor-pointer rounded-md border-0 bg-transparent px-1.5 text-lg leading-none text-white/60 hover:text-white"
      >
        ×
      </button>
    </div>
  );
}
