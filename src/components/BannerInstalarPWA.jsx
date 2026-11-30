import { useEffect, useState } from "react";

const STORAGE_KEY = "pwa_banner_oculto";

function esModoStandalone() {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true
  );
}

function detectarPlataformaMovil() {
  if (typeof navigator === "undefined") return { esMovil: false, esIOS: false };
  const ua = navigator.userAgent || "";
  const esIOS =
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const esAndroid = /Android/i.test(ua);
  return { esMovil: esIOS || esAndroid, esIOS };
}

export default function BannerInstalarPWA() {
  const [visible, setVisible] = useState(false);
  const [promptInstalacion, setPromptInstalacion] = useState(null);
  const [esIOS, setEsIOS] = useState(false);

  useEffect(() => {
    if (esModoStandalone()) return;
    if (sessionStorage.getItem(STORAGE_KEY) === "1") return;

    const { esMovil, esIOS: ios } = detectarPlataformaMovil();
    if (!esMovil) return;

    setEsIOS(ios);

    if (ios) {
      setVisible(true);
      return;
    }

    const manejarBeforeInstall = (event) => {
      event.preventDefault();
      setPromptInstalacion(event);
      setVisible(true);
    };

    const manejarAppInstalled = () => {
      setVisible(false);
      setPromptInstalacion(null);
    };

    window.addEventListener("beforeinstallprompt", manejarBeforeInstall);
    window.addEventListener("appinstalled", manejarAppInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", manejarBeforeInstall);
      window.removeEventListener("appinstalled", manejarAppInstalled);
    };
  }, []);

  function cerrarBanner() {
    sessionStorage.setItem(STORAGE_KEY, "1");
    setVisible(false);
  }

  async function instalarApp() {
    if (!promptInstalacion) return;
    await promptInstalacion.prompt();
    const { outcome } = await promptInstalacion.userChoice;
    if (outcome === "accepted") {
      setVisible(false);
    }
    setPromptInstalacion(null);
  }

  if (!visible) return null;

  return (
    <div className="mx-4 mt-3 mb-2 flex items-center justify-between gap-3 rounded-xl border border-[#e8e3dc] bg-white px-4 py-3 text-sm shadow-sm">
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-[#30283b]">Añadir a inicio</p>
        {esIOS ? (
          <p className="text-xs text-[#716b78]">
            Toca <span className="font-semibold text-[#30283b]">Compartir</span> y luego{" "}
            <span className="font-semibold text-[#30283b]">Agregar a inicio</span> para abrirla como app.
          </p>
        ) : (
          <p className="text-xs text-[#716b78]">
            Instala la app en tu celular para entrar más rápido y sin barra del navegador.
          </p>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {!esIOS && promptInstalacion && (
          <button
            type="button"
            onClick={instalarApp}
            className="rounded-lg bg-[#68468e] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#563773]"
          >
            Añadir a inicio
          </button>
        )}
        <button
          type="button"
          onClick={cerrarBanner}
          aria-label="Cerrar aviso"
          className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#716b78] hover:bg-[#f1ebf7] hover:text-[#30283b]"
        >
          Cerrar
        </button>
      </div>
    </div>
  );
}