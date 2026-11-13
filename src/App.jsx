import { useState } from "react";
import Catalogo from "./pages/Catalogo";
import CrearEvento from "./pages/CrearEvento";

const estiloNavegacion = {
  display: "flex",
  gap: "8px",
};

function App() {
  const [vista, setVista] = useState("catalogo");
  const [refreshToken, setRefreshToken] = useState(0);

  return (
    <div style={{ minHeight: "100vh", background: "#f7f5f2", textAlign: "left" }}>
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "16px",
          padding: "16px max(16px, calc((100% - 1040px) / 2))",
          borderBottom: "1px solid #e8e3dc",
          background: "#fff",
        }}
      >
        <a
          href="/"
          onClick={(event) => {
            event.preventDefault();
            setVista("catalogo");
          }}
          style={{ color: "#30283b", fontWeight: "700", textDecoration: "none" }}
        >
          Patito
        </a>
        <nav aria-label="Navegación principal" style={estiloNavegacion}>
          <button
            type="button"
            onClick={() => setVista("catalogo")}
            aria-current={vista === "catalogo" ? "page" : undefined}
            style={{
              padding: "9px 12px",
              border: 0,
              borderRadius: "8px",
              background: vista === "catalogo" ? "#f1ebf7" : "transparent",
              color: "#68468e",
              cursor: "pointer",
            }}
          >
            Catálogo
          </button>
          <button
            type="button"
            onClick={() => setVista("crear")}
            aria-current={vista === "crear" ? "page" : undefined}
            style={{
              padding: "9px 12px",
              border: 0,
              borderRadius: "8px",
              background: vista === "crear" ? "#f1ebf7" : "transparent",
              color: "#68468e",
              cursor: "pointer",
            }}
          >
            Crear evento
          </button>
        </nav>
      </header>

      {vista === "catalogo" ? (
        <Catalogo refreshToken={refreshToken} />
      ) : (
        <CrearEvento
          onGuardado={(publicado) => {
            if (publicado) {
              setRefreshToken((token) => token + 1);
              setVista("catalogo");
            } else {
              alert("Borrador guardado.");
             }
}}
        />
      )}
    </div>
  );
}

export default App;
