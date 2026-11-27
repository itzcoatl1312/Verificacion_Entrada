export default function BarraNavegacion({
  opciones,
  vistaActual,
  onCambiarVista,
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
    </nav>
  );
}
