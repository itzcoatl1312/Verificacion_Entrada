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
      <div className="min-h-screen bg-[#f7f5f2] text-left">
        <header
          style={{
            paddingTop: "calc(1rem + env(safe-area-inset-top, 0px))",
          }}
          className="flex flex-col items-start justify-between gap-4 border-b border-[#e8e3dc] bg-white px-4 pb-4 md:flex-row md:items-center md:px-[max(1rem,calc((100%-1040px)/2))]"
        >
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setVista(vistasPermitidas[0] || "catalogo")}
              className="cursor-pointer border-0 bg-transparent p-0 text-base font-bold text-[#30283b] no-underline"
            >
              Escaner QR
            </button>
            <button
              type="button"
              onClick={salir}
              className="cursor-pointer rounded-lg border border-[#68468e] bg-white px-3 py-2 text-sm font-medium text-[#68468e] transition-colors hover:bg-[#f1ebf7]"
            >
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