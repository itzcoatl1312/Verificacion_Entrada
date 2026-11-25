export default function BarraNavegacion({
  opciones,
  vistaActual,
  onCambiarVista,
  mostrarCerrarSesion,
  onCerrarSesion,
}) {
  return (
    <nav aria-label="Navegación principal" className="app-nav">
      {opciones.map(([nombre, texto]) => (
        <button
          key={nombre}
          type="button"
          onClick={() => onCambiarVista(nombre)}
          aria-current={vistaActual === nombre ? "page" : undefined}
          className="catalogo_btn"
        >
          {texto}
        </button>
      ))}
      {mostrarCerrarSesion && (
        <button type="button" onClick={onCerrarSesion} className="app-logout">
          Cerrar sesión
        </button>
      )}
    </nav>
  );
}