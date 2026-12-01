import { useState } from "react";
import "./App.css";
import Catalogo from "./pages/Catalogo";
import CrearEvento from "./pages/CrearEvento";
import Administrador from "./pages/Administrador";
import Visitante from "./pages/Visitante";
import MisBoletos from "./pages/MisBoletos";
import Validador from "./pages/Validador";
<<<<<<< Updated upstream
=======
import Borradores from "./pages/Borradores";
import Login from "./pages/Login";
import BarraNavegacion from "./components/BarraNavegacion";
import BannerInstalarPWA from "./components/BannerInstalarPWA";
import LogoQR from "./components/LogoQR";
import Aviso from "./components/Aviso";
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
>>>>>>> Stashed changes

function App() {
  const [vista, setVista] = useState("catalogo");
  const [refreshToken, setRefreshToken] = useState(0);
<<<<<<< Updated upstream
=======
  const [aviso, setAviso] = useState(null);
  const { role } = useAuth();
>>>>>>> Stashed changes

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
<<<<<<< Updated upstream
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
=======
      <div className="min-h-screen bg-[#d9d0e4] text-left">
        <header
          style={{
            paddingTop: "calc(1rem + env(safe-area-inset-top, 0px))",
          }}
          className="flex flex-col items-start justify-between gap-4 border-b border-[#33284a] bg-[#1f1a2b] px-4 pb-4 md:flex-row md:items-center md:px-[max(1rem,calc((100%-1040px)/2))]"
        >
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setVista(vistasPermitidas[0] || "catalogo")}
              className="font-display group flex cursor-pointer items-center gap-2.5 border-0 bg-transparent p-0 text-lg font-bold tracking-wide text-white no-underline"
            >
              <LogoQR className="h-9 w-9 rounded-[10px] ring-1 ring-white/20 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110" />
              QUBI
            </button>
            <button
              type="button"
              onClick={salir}
              className="cursor-pointer rounded-lg border border-white/25 bg-transparent px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-white/10"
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

        <div key={vistaActual} className="anim-vista">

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
                setAviso({ id: Date.now(), texto: "Borrador guardado." });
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
      </div>
      <Aviso aviso={aviso} onCerrar={() => setAviso(null)} />
>>>>>>> Stashed changes
    </Login>
  );
}

export default App;
