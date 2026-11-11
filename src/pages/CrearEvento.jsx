import FormularioEvento from "../components/FormularioEvento";

export default function CrearEvento({ creadoPor, onGuardado }) {
  return (
    <main>
      <p>
        Administración
      </p>
      <h1>Crear evento</h1>
      <p>
        Completa la información para agregar un evento al catálogo.
      </p>
      <FormularioEvento creadoPor={creadoPor} onGuardado={onGuardado} />
    </main>
  );
}
