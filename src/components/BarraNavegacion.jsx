export default function BarraNavegacion({
  opciones,
  vistaActual,
  onCambiarVista,
  mostrarCerrarSesion,
  onCerrarSesion,
}) {
  return (
    <nav aria-label="Navegación principal" className="flex w-full flex-wrap justify-start gap-2 sm:w-auto sm:justify-end">
      {opciones.map(([nombre, texto]) => (
        <button
          key={nombre}
          type="button"
          onClick={() => onCambiarVista(nombre)}
          aria-current={vistaActual === nombre ? "page" : undefined}
          className={`rounded px-3.5 py-2.5 text-[0.84rem] font-bold tracking-[0.035em] text-ink uppercase transition-colors ${
            vistaActual === nombre ? "bg-accent" : "hover:bg-accent/15"
          }`}
        >
          {texto}
        </button>
      ))}
      {mostrarCerrarSesion && (
        <button
          type="button"
          onClick={onCerrarSesion}
          className="rounded border border-ink bg-white px-3 py-2 text-sm font-bold tracking-wide text-ink uppercase transition-colors hover:bg-accent"
        >
          Cerrar sesión
        </button>
      )}
    </nav>
  );
}