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
  const [mostrarGuia, setMostrarGuia] = useState(false);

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

    setVisible(true);

    const manejarBeforeInstall = (event) => {
      event.preventDefault();
      setPromptInstalacion(event);
    };

    const manejarAppInstalled = () => {
      setVisible(false);
      setMostrarGuia(false);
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
    setMostrarGuia(false);
    setVisible(false);
  }

  async function manejarClickInstalar() {
    if (!esIOS && promptInstalacion) {
      await promptInstalacion.prompt();
      const { outcome } = await promptInstalacion.userChoice;
      if (outcome === "accepted") {
        setVisible(false);
        setMostrarGuia(false);
      }
      setPromptInstalacion(null);
      return;
    }

    setMostrarGuia(true);
  }

  if (!visible) return null;

  return (
    <>
      <div className="mx-4 mt-3 mb-2 flex items-center justify-between gap-3 rounded-xl border border-[#cfc4dc] bg-[#f3eef8] px-4 py-2.5 text-sm shadow-sm">
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold text-[#30283b]">
            Agrega Escaner QR a tu pantalla de inicio
          </p>
          <p className="truncate text-xs text-[#716b78]">
            Acceso rápido sin barra del navegador
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={manejarClickInstalar}
            className="rounded-lg bg-[#1f1a2b] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#3a2d54]"
          >
            Instalar
          </button>
          <button
            type="button"
            onClick={cerrarBanner}
            aria-label="Cerrar aviso"
            className="rounded-lg px-2 py-1 text-sm font-medium text-[#716b78] hover:bg-[#e4d9f0] hover:text-[#30283b]"
          >
            ✕
          </button>
        </div>
      </div>

      {mostrarGuia && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-4 sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-guia-pwa"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#cfc4dc] bg-[#f3eef8] p-5 shadow-xl">
            <div className="text-center">
              <img
                src="/pwa-192x192.png"
                alt="Ícono de Escaner QR"
                className="mx-auto mb-3 h-14 w-14 rounded-2xl object-cover shadow-sm"
              />
              <h2 id="titulo-guia-pwa" className="text-lg font-bold text-[#30283b]">
                Instala Escaner QR en 2 pasos
              </h2>
              <p className="mt-1 text-xs text-[#716b78]">
                Sin descargas ni tienda — directo a tu pantalla de inicio
              </p>
            </div>

            <div className="mt-4 space-y-3">
              <div className="flex items-center gap-3 rounded-xl border border-[#cfc4dc] bg-[#e9e2f1] p-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#1f1a2b] text-xs font-bold text-white">
                  1
                </span>
                <p className="flex-1 text-xs font-medium text-[#30283b]">
                  Toca el botón <span className="font-bold">Compartir</span> en la barra del navegador
                </p>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-[#cfc4dc] bg-[#e9e2f1] p-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#1f1a2b] text-xs font-bold text-white">
                  2
                </span>
                <p className="flex-1 text-xs font-medium text-[#30283b]">
                  Baja y elige <span className="font-bold">Agregar a pantalla de inicio</span>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setMostrarGuia(false)}
              className="mt-5 w-full rounded-xl bg-[#e4d9f0] py-2.5 text-sm font-semibold text-[#68468e] hover:bg-[#e5d9f2]"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </>
  );
}