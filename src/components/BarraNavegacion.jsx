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
                ? "bg-surface-raised font-semibold text-ink"
                : "bg-transparent text-accent hover:bg-surface-raised/60"
            }`}
          >
            {texto}
          </button>
        );
      })}
    </nav>
  );
}