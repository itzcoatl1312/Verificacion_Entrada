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
        <div><span className="inline-block rounded-sm bg-accent px-2 py-1 text-[11px] font-bold tracking-wider text-ink uppercase">Visitante</span><h1 className="my-2 text-[26px] text-ink">Mis boletos</h1></div>
      </header>
      {error && <div role="alert" className="mb-5 rounded-lg bg-red-50 px-4 py-3 text-red-800">{error}</div>}
      {!user?.uid && <p className="mb-6 rounded-lg border border-amber-200 bg-amber-50 px-[18px] py-3.5 text-sm text-amber-900">Inicia sesión para consultar tus boletos.</p>}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {boletos.map((boleto) => (
          <article key={boleto.id} className="overflow-hidden rounded-md border border-line bg-white shadow-sm">
            <div className="flex h-full flex-col bg-white text-ink">
              <div className="flex flex-1 flex-col p-5">
                <span className={`self-start rounded-full px-2 py-0.5 text-[11px] font-semibold ${boleto.estado === "utilizado" ? "bg-red-100 text-red-800" : "bg-green-100 text-green-800"}`}>{boleto.estado}</span>
                <h2 className="my-2.5 text-lg leading-tight text-ink">{boleto.eventoNombre}</h2>
                <div className="my-3 grid place-items-center"><QRCodeSVG value={boleto.token} size={180} /></div>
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
