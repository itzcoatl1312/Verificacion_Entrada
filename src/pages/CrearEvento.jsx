import FormularioEvento from "../components/FormularioEvento";
import "../CrearEvento.css";

export default function CrearEvento({ creadoPor, onGuardado }) {
  return (
<<<<<<< Updated upstream
    <main className="crear-evento-page">
      <header className="crear-evento-header">
        <span className="crear-evento-eyebrow">
=======
    <main className="mx-auto max-w-[1040px] px-4 py-6">
      <header className="mb-6">
        <span className="inline-block rounded-md bg-[#e4d9f0] px-2.5 py-1 text-xs font-bold tracking-[0.06em] text-[#68468e] uppercase">
>>>>>>> Stashed changes
          Administración
        </span>
        <h1 className="crear-evento-title">
          Crear evento
        </h1>
        <p className="crear-evento-description">
          Completa la información para agregar un evento al catálogo.
        </p>
      </header>

      <FormularioEvento creadoPor={creadoPor} onGuardado={onGuardado} />
    </main>
  );
}