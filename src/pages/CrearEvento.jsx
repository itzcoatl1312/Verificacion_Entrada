import FormularioEvento from "../components/FormularioEvento";

export default function CrearEvento({ creadoPor, onGuardado }) {
  return (
    <main
      style={{
        width: "min(100% - 32px, 760px)",
        margin: "40px auto",
        padding: "28px",
        border: "1px solid #e8e3dc",
        borderRadius: "14px",
        background: "#fff",
        color: "#30283b",
        textAlign: "left",
        boxShadow: "0 8px 26px rgba(48, 40, 59, 0.06)",
      }}
    >
      <p
        style={{
          margin: "0 0 8px",
          color: "#7651a5",
          fontSize: "12px",
          fontWeight: "700",
          letterSpacing: "1.2px",
          textTransform: "uppercase",
        }}
      >
        Administración
      </p>
      <h1 style={{ margin: "0 0 8px", fontSize: "30px" }}>Crear evento</h1>
      <p style={{ margin: "0 0 24px", color: "#716b75", fontSize: "14px" }}>
        Completa la información para agregar un evento al catálogo.
      </p>
      <FormularioEvento creadoPor={creadoPor} onGuardado={onGuardado} />
    </main>
  );
}
