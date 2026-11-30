import FormularioEvento from "../components/FormularioEvento";

export default function CrearEvento({ creadoPor, onGuardado }) {
  return (
    <main className="mx-auto max-w-[1040px] px-4 py-6">
      <header className="mb-6">
        <span className="inline-block rounded-md bg-[#f1ebf7] px-2.5 py-1 text-xs font-bold tracking-[0.06em] text-[#68468e] uppercase">
          Administración
        </span>
        <h1 className="mt-2 text-2xl font-bold text-[#30283b] sm:text-3xl">
          Crear evento
        </h1>
        <p className="mt-1 text-sm text-[#716b78]">
          Completa la información para agregar un evento al catálogo.
        </p>
      </header>

      <FormularioEvento creadoPor={creadoPor} onGuardado={onGuardado} />
    </main>
  );
}