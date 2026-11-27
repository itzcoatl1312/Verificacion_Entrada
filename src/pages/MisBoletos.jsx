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
    let vigente = true;
    cargarBoletosUsuario(user.uid)
      .then((lista) => {
        if (vigente) setBoletos(lista);
      })
      .catch((errorCarga) => {
        if (vigente) setError(errorCarga.message);
      });
    return () => {
      vigente = false;
    };
  }, [user?.uid]);

  return (
    <main className="catalogo-page">
      <header className="catalogo-header">
        <div><span className="catalogo-eyebrow">Visitante</span><h1 className="catalogo-title">Mis boletos</h1></div>
      </header>
      {error && <div role="alert" className="catalogo-error">{error}</div>}
      {!user?.uid && <p className="catalogo-demo">Inicia sesión para consultar tus boletos.</p>}
      <div className="catalogo-grid">
        {boletos.map((boleto) => (
          <article key={boleto.id} className="catalogo-card">
            <div className="evento-card">
              <div className="evento-card__contenido">
                <span className={`evento-card__estado${boleto.estado === "utilizado" ? " evento-card__estado--cancelado" : ""}`}>{boleto.estado}</span>
                <h2 className="evento-card__titulo">{boleto.eventoNombre}</h2>
                <div className="boleto-qr"><QRCodeSVG value={boleto.token} size={180} /></div>
                <p className="evento-card__descripcion">Presenta este código en el punto de acceso.</p>
              </div>
            </div>
          </article>
        ))}
      </div>
      {user?.uid && boletos.length === 0 && <p className="catalogo-loading">No tienes boletos registrados.</p>}
    </main>
  );
}
