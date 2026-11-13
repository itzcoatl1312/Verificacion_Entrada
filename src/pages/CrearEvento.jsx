import FormularioEvento from "../components/FormularioEvento";

export default function CrearEvento({ creadoPor, onGuardado }) {
  return (
    <main
      style={{
        maxWidth: "820px",
        margin: "0 auto",
        padding: "32px 16px",
      }}
    >
      <header
        style={{
          marginBottom: "28px",
          borderBottom: "1px solid #e8e3dc",
          paddingBottom: "16px",
        }}
      >
        <span
          style={{
            fontSize: "11px",
            fontWeight: "700",
            textTransform: "uppercase",
            letterSpacing: "0.05em",
            color: "#68468e",
            background: "#f1ebf7",
            padding: "4px 8px",
            borderRadius: "4px",
          }}
        >
          Administración
        </span>
        <h1
          style={{
            fontSize: "26px",
            color: "#30283b",
            margin: "8px 0 4px 0",
          }}
        >
          Crear evento
        </h1>
        <p style={{ color: "#665e6d", margin: 0, fontSize: "14px" }}>
          Completa la información para agregar un evento al catálogo.
        </p>
      </header>

      <FormularioEvento creadoPor={creadoPor} onGuardado={onGuardado} />
    </main>
  );
}