import { useState } from "react";
import "./App.css";
import Catalogo from "./pages/Catalogo";
import CrearEvento from "./pages/CrearEvento";
import Administrador from "./pages/Administrador";
import Visitante from "./pages/Visitante";
import MisBoletos from "./pages/MisBoletos";
import Validador from "./pages/Validador";
import Login from "./pages/Login";

function App() {
  const [vista, setVista] = useState("catalogo");
  const [refreshToken, setRefreshToken] = useState(0);

  const opciones = [
    ["catalogo", "Catálogo"],
    ["crear", "Crear evento"],
    ["visitante", "Reservar"],
    ["boletos", "Mis boletos"],
    ["validador", "Validador"],
    ["admin", "Administrador"],
  ];

  return (
    <Login>
      <div className="uno">
        <header className="unopuntodos">
          <button type="button" onClick={() => setVista("catalogo")} className="dos app-logo">
            Patito
          </button>
          <nav aria-label="Navegación principal" className="app-nav">
            {opciones.map(([nombre, texto]) => (
              <button
                key={nombre}
                type="button"
                onClick={() => setVista(nombre)}
                aria-current={vista === nombre ? "page" : undefined}
                className="catalogo_btn"
              >
                {texto}
              </button>
            ))}
          </nav>
        </header>

        {vista === "catalogo" && <Catalogo refreshToken={refreshToken} />}
        {vista === "crear" && (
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
        {vista === "visitante" && <Visitante />}
        {vista === "boletos" && <MisBoletos />}
        {vista === "validador" && <Validador />}
        {vista === "admin" && <Administrador />}
      </div>
    </Login>
  );
}

export default App;
