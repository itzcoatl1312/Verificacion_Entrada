import { useState } from "react";
import "./App.css";
import Catalogo from "./pages/Catalogo";
import CrearEvento from "./pages/CrearEvento";
import Visitante from "./pages/Visitante";
import MisBoletos from "./pages/MisBoletos";
import Validador from "./pages/Validador";
import Borradores from "./pages/Borradores";
import Login from "./pages/Login";
import BarraNavegacion from "./components/BarraNavegacion";
import BannerInstalarPWA from "./components/BannerInstalarPWA";
import { useAuth } from "./hooks/useAuth";
import { cerrarSesion } from "./data/auth";

const opcionesPorRol = {
  visitante: [
    ["catalogo", "Catálogo"],
    ["visitante", "Reservar"],
    ["boletos", "Mis boletos"],
  ],
  validador: [
    ["validador", "Validador"],
  ],
  administrador: [
    ["catalogo", "Catálogo"],
    ["crear", "Crear evento"],
    ["borradores", "Borradores"],
    ["visitante", "Reservar"],
    ["boletos", "Mis boletos"],
    ["validador", "Validador"],
  ],
};

function App() {
  const [vista, setVista] = useState("catalogo");
  const [refreshToken, setRefreshToken] = useState(0);
  const { role } = useAuth();

  const opciones = opcionesPorRol[role] || [];
  const vistasPermitidas = opciones.map(([nombre]) => nombre);
  const vistaActual = vistasPermitidas.includes(vista)
    ? vista
    : vistasPermitidas[0];

  async function salir() {
    await cerrarSesion();
  }

  return (
    <Login>
      <div className="uno">
        <header className="unopuntodos">
          <div className="app-brand">
            <button
              type="button"
              onClick={() => setVista(vistasPermitidas[0] || "catalogo")}
              className="dos app-logo"
            >
              Escaner QR
            </button>
            <button type="button" onClick={salir} className="app-logout">
              Cerrar sesión
            </button>
          </div>
          <BarraNavegacion
            opciones={opciones}
            vistaActual={vistaActual}
            onCambiarVista={setVista}
          />
        </header>

        <BannerInstalarPWA />

        {vistaActual === "catalogo" && vistasPermitidas.includes("catalogo") && (
          <Catalogo refreshToken={refreshToken} />
        )}
        {vistaActual === "crear" && vistasPermitidas.includes("crear") && (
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
        {vistaActual === "borradores" && vistasPermitidas.includes("borradores") && (
          <Borradores />
        )}
        {vistaActual === "visitante" && vistasPermitidas.includes("visitante") && (
          <Visitante />
        )}
        {vistaActual === "boletos" && vistasPermitidas.includes("boletos") && (
          <MisBoletos />
        )}
        {vistaActual === "validador" && vistasPermitidas.includes("validador") && (
          <Validador />
        )}
      </div>
    </Login>
  );
}

export default App;