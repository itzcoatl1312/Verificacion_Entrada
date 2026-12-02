import FormularioEvento from "../components/FormularioEvento";
import "../CrearEvento.css";

export default function CrearEvento({ creadoPor, onGuardado }) {
  return (
    <main className="crear-evento-page">
      <header className="crear-evento-header">
        <span className="crear-evento-eyebrow">
          Administración
        </span>
        <h1 className="crear-evento-title">
          Crear evento
        </h1>
        <p className="crear-evento-description">
          Completa la información para agregar un evento al catálogo.
        </p>
      </header>
z
      <FormularioEvento creadoPor={creadoPor} onGuardado={onGuardado} />
    </main>
  );
}