export default function BarraNavegacion({
  opciones,
  vistaActual,
  onCambiarVista,
}) {
  return (
    <nav
      aria-label="Navegación principal"
      className="flex w-full flex-wrap justify-start gap-2 md:w-auto md:justify-end"
    >
      {opciones.map(([nombre, texto]) => {
        const activa = vistaActual === nombre;
        return (
          <button
            key={nombre}
            type="button"
            onClick={() => onCambiarVista(nombre)}
            aria-current={activa ? "page" : undefined}
            className={`cursor-pointer rounded-lg border-0 px-3 py-2 text-sm font-medium transition-colors ${
              activa
                ? "bg-[#f1ebf7] font-semibold text-[#30283b]"
                : "bg-transparent text-[#68468e] hover:bg-[#f1ebf7]/60"
            }`}
          >
            {texto}
          </button>
        );
      })}
    </nav>
  );
}