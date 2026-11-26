import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { cargarBoletosUsuario } from "../services/boletos";

export default function MisBoletos() {
  const [boletos, setBoletos] = useState([]);
  const [error, setError] = useState("");
  const nombre = localStorage.getItem("visitanteNombre") || "";

  useEffect(() => {
    if (!nombre) return;
    cargarBoletosUsuario(nombre).then(setBoletos).catch((errorCarga) => setError(errorCarga.message));
  }, [nombre]);

  return (
    <main className="catalogo-page">
      <header className="catalogo-header">
        <div><span className="catalogo-eyebrow">Visitante</span><h1 className="catalogo-title">Mis boletos</h1></div>
      </header>
      {error && <div role="alert" className="catalogo-error">{error}</div>}
      {!nombre && <p className="catalogo-demo">Reserva un boleto desde la sección Reservar para crear tu identificación.</p>}
      <div className="catalogo-grid">
        {boletos.map((boleto) => (
          <article key={boleto.id} className="catalogo-card">
            <div className="evento-card">
              <div className="evento-card__contenido">
                <span className={`evento-card__estado${boleto.estado === "utilizado" ? " evento-card__estado--cancelado" : ""}`}>{boleto.estado}</span>
                <h2 className="evento-card__titulo">{boleto.eventoNombre}</h2>
                {boleto.estado === "vigente" ? (
                  <>
                    <div className="boleto-qr"><QRCodeSVG value={boleto.token} size={180} marginSize={2} level="M" /></div>
                    <p className="evento-card__descripcion">Presenta este código en el punto de acceso.</p>
                  </>
                ) : (
                  <p className="evento-card__descripcion">
                    {boleto.estado === "utilizado" ? "Este boleto ya fue utilizado." : "Este boleto ya no es válido."}
                  </p>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
      {nombre && boletos.length === 0 && <p className="catalogo-loading">No tienes boletos registrados.</p>}
    </main>
  );
}
