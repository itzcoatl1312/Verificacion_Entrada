import FormularioEvento from "../components/FormularioEvento";

export default function CrearEvento({ creadoPor, onGuardado }) {
  return (
    <main className="mx-auto w-full max-w-[852px] px-4 py-8">
      <header className="mb-7 border-b border-line pb-4">
        <span className="mb-2 inline-block rounded-sm bg-accent px-2 py-1 text-[11px] font-bold tracking-wider text-accent-ink uppercase">
          Administración
        </span>
        <h1 className="my-2 text-[26px] text-ink">
          Crear evento
        </h1>
        <p className="m-0 text-sm text-muted">
          Completa la información para agregar un evento al catálogo.
        </p>
      </header>

      <FormularioEvento creadoPor={creadoPor} onGuardado={onGuardado} />
    </main>
  );
}