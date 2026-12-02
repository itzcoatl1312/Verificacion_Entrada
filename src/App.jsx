import { useState } from "react";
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
import logo from "./assets/Guerreros_ Música, Boletos y Ritmo.png";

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
      <div className="min-h-screen bg-paper text-left text-ink">
        <header className="mx-auto flex w-full max-w-[1072px] flex-col items-start justify-between gap-4 border-b border-line bg-white px-4 py-4 sm:flex-row sm:items-center">
          <div className="flex items-center">
            <button
              type="button"
              onClick={() => setVista("catalogo")}
              className="inline-flex border-0 bg-transparent p-0 text-ink"
            >
              <img
                className="block h-[72px] w-[184px] object-cover object-[center_38%]"
                src={logo}
                alt="Warriors, boletos para conciertos"
              />
            </button>
          </div>
          <BarraNavegacion
            opciones={opciones}
            vistaActual={vistaActual}
            onCambiarVista={setVista}
            mostrarCerrarSesion={Boolean(user)}
            onCerrarSesion={salir}
          />
        </header>

        {errorSesion && (
          <p role="alert" className="mx-auto my-4 w-[calc(100%-2rem)] max-w-[1040px] text-red-800">
            {errorSesion}
          </p>
        )}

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
