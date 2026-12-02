import { useState } from "react";
import "./App.css";
import { cerrarSesion } from "./services/auth";
import { useAuth } from "./hooks/useAuth";
import BarraNavegacion from "./components/BarraNavegacion";
import Catalogo from "./pages/Catalogo";
import CrearEvento from "./pages/CrearEvento";
import Administrador from "./pages/Administrador";
import Visitante from "./pages/Visitante";
import MisBoletos from "./pages/MisBoletos";
import Validador from "./pages/Validador";
import Login from "./pages/Login";
<<<<<<< Updated upstream
=======
import BarraNavegacion from "./components/BarraNavegacion";
import { useAuth } from "./hooks/useAuth";
import { cerrarSesion } from "./data/auth";
import logo from "./assets/Guerreros_ Música, Boletos y Ritmo.png";
>>>>>>> Stashed changes

const opcionesPorRol = {
  administrador: [
    ["catalogo", "Catálogo"],
    ["crear", "Crear evento"],
    ["admin", "Administrador"],
  ],
  validador: [
    ["catalogo", "Catálogo"],
    ["validador", "Validador"],
  ],
  visitante: [
    ["catalogo", "Catálogo"],
    ["visitante", "Reservar"],
    ["boletos", "Mis boletos"],
  ],
};

function App() {
  const [vista, setVista] = useState("catalogo");
  const [refreshToken, setRefreshToken] = useState(0);
  const [errorSesion, setErrorSesion] = useState("");
  const { user, profile } = useAuth();
  const rol = profile?.rol;
  const opciones = opcionesPorRol[rol] || [];
  const vistaPermitida = opciones.some(([nombre]) => nombre === vista);
  const vistaActual = vistaPermitida ? vista : "catalogo";

  async function salir() {
    setErrorSesion("");
    try {
      await cerrarSesion();
    } catch (error) {
      setErrorSesion(error.message || "No fue posible cerrar sesión.");
    }
  }

  return (
    <Login>
<<<<<<< Updated upstream
      <div className="uno">
        <header className="unopuntodos">
          <button type="button" onClick={() => setVista("catalogo")} className="dos app-logo">
            Patito
=======
    <div className="uno">
      <header className="unopuntodos">
        <div className="app-brand">
          <button
            type="button"
            onClick={() => setVista(vistasPermitidas[0] || "catalogo")}
            className="dos app-logo"
          >
            <img className="app-logo-image" src={logo} alt="Warriors, boletos para conciertos" />
>>>>>>> Stashed changes
          </button>
          <BarraNavegacion
            opciones={opciones}
            vistaActual={vistaActual}
            onCambiarVista={setVista}
            mostrarCerrarSesion={Boolean(user)}
            onCerrarSesion={salir}
          />
        </header>

        {errorSesion && <p role="alert" className="app-session-error">{errorSesion}</p>}

        {vistaActual === "catalogo" && (
          <Catalogo
            refreshToken={refreshToken}
            puedeCancelar={rol === "administrador"}
          />
        )}
        {rol === "administrador" && vistaActual === "crear" && (
          <CrearEvento
            creadoPor={user.uid}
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
        {rol === "visitante" && vistaActual === "visitante" && <Visitante />}
        {rol === "visitante" && vistaActual === "boletos" && <MisBoletos />}
        {rol === "validador" && vistaActual === "validador" && <Validador />}
        {rol === "administrador" && vistaActual === "admin" && <Administrador />}
      </div>
    </Login>
  );
}

export default App;
