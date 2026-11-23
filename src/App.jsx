import { useState } from "react";
import Login from "./pages/Login";
import { cerrarSesion } from "./data/auth";
import Catalogo from "./pages/Catalogo";
import CrearEvento from "./pages/CrearEvento";
import './App.css';

const estiloNavegacion = {
  display: "flex",
  gap: "8px",
};

function App() {
  const [vista, setVista] = useState("catalogo");
  const [refreshToken, setRefreshToken] = useState(0);

  return (
    <Login>
    <div className="uno">
      <header className="unopuntodos">
        <a href="/" onClick={(event) => { event.preventDefault(); setVista("catalogo"); }} className="dos">
          Patito
        </a>
        <nav aria-label="Navegación principal" style={estiloNavegacion}>
          <button
            type="button"
            onClick={() => setVista("catalogo")}
            aria-current={vista === "catalogo" ? "page" : undefined}
            className="catalogo_btn"
          >
            Catálogo
          </button>
          <button
            type="button"
            onClick={() => setVista("crear")}
            aria-current={vista === "crear" ? "page" : undefined}
            className="crear_evento_btn"
          >
            Crear evento
          </button>
          <button className="crear_evento_btn" type="button" onClick={() => cerrarSesion()}>
            Cerrar sesión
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
    </Login>
  );
}

export default App;
