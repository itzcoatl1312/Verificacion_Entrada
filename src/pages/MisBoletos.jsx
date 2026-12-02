import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { cargarBoletosUsuario } from "../services/boletos";
import { useAuth } from "../hooks/useAuth";

export default function MisBoletos() {
  const { user } = useAuth();
  const [boletos, setBoletos] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user?.uid) return;
    cargarBoletosUsuario(user.uid)
      .then(setBoletos)
      .catch((errorCarga) => setError(errorCarga.message || "No fue posible cargar tus boletos."));
  }, [user?.uid]);

  return (
    <main className="mx-auto w-full max-w-[1072px] px-4 py-8">
      <header className="mb-7 border-b border-line pb-4">
        <div><span className="inline-block rounded-sm bg-accent px-2 py-1 text-[11px] font-bold tracking-wider text-accent-ink uppercase">Visitante</span><h1 className="my-2 text-[26px] text-ink">Mis boletos</h1></div>
      </header>
      {error && <div role="alert" className="mb-5 rounded-lg bg-red-950/50 px-4 py-3 text-red-200">{error}</div>}
      {!user?.uid && <p className="mb-6 rounded-lg border border-amber-800 bg-amber-950/50 px-[18px] py-3.5 text-sm text-amber-200">Inicia sesión para consultar tus boletos.</p>}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {boletos.map((boleto) => (
          <article key={boleto.id} className="overflow-hidden rounded-md border border-line bg-surface shadow-sm">
            <div className="flex h-full flex-col bg-surface text-ink">
              <div className="flex flex-1 flex-col p-5">
                <span className={`self-start rounded-full px-2 py-0.5 text-[11px] font-semibold ${boleto.estado === "utilizado" ? "bg-red-950/60 text-red-200" : "bg-green-950/50 text-green-200"}`}>{boleto.estado}</span>
                <h2 className="my-2.5 text-lg leading-tight text-ink">{boleto.eventoNombre}</h2>
                <div className="my-3 grid place-items-center rounded bg-white p-3">
                  <QRCodeSVG value={boleto.token} size={180} bgColor="#ffffff" fgColor="#000000" />
                </div>
                <p className="mb-4 text-[13px] leading-relaxed text-muted">Presenta este código en el punto de acceso.</p>
              </div>
            </div>
          </article>
        ))}
      </div>
      {user?.uid && boletos.length === 0 && <p className="p-10 text-center text-muted">No tienes boletos registrados.</p>}
    </main>
  );
}
