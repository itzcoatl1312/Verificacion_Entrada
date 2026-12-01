<<<<<<< Updated upstream
=======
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
                ? "bg-[#68468e] font-semibold text-white"
                : "bg-transparent text-[#cfc3e0] hover:bg-white/10 hover:text-white"
            }`}
          >
            {texto}
          </button>
        );
      })}
    </nav>
  );
}
>>>>>>> Stashed changes
