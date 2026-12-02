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
import logo from "./assets/WhatsApp Image 2026-12-01 at 8.42.58 PM.jpeg";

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
      <div className="min-h-screen bg-gradient-to-b from-purple/15 via-paper to-paper text-left text-ink">
        <header
          style={{
            paddingTop: "calc(1rem + env(safe-area-inset-top, 0px))",
          }}
          className="mx-auto flex w-full max-w-[1072px] flex-col items-start justify-between gap-4 border-b border-magenta/30 bg-surface px-4 py-4 sm:flex-row sm:items-center"
        >
          <div className="flex items-center">
            <button
              type="button"
              onClick={() => setVista(vistasPermitidas[0] || "catalogo")}
              className="inline-flex border-0 bg-transparent p-0 text-ink"
            >
              <img
                className="block h-[72px] w-[184px] object-contain mix-blend-screen"
                src={logo}
                alt="PulsePass, acceso a conciertos y eventos"
              />
            </button>
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
            <BarraNavegacion
              opciones={opciones}
              vistaActual={vistaActual}
              onCambiarVista={setVista}
            />
            <button
              type="button"
              onClick={salir}
              className="min-h-[42px] rounded border border-magenta bg-magenta px-4 py-2 font-bold tracking-wide text-white uppercase transition-colors hover:border-magenta-dark hover:bg-magenta-dark"
            >
              Cerrar sesión
            </button>
          </div>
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