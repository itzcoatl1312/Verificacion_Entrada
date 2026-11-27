import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { escucharBoletosUsuario } from "../services/boletos";
import { escucharEventosPublicos } from "../services/eventos";
import { useAuth } from "../hooks/useAuth";

export default function MisBoletos() {
  const { user } = useAuth();
  const [boletos, setBoletos] = useState([]);
  const [eventos, setEventos] = useState([]);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    if (!user?.uid) return;
    let vigente = true;
    let boletosListos = false;
    let eventosListos = false;
    const actualizarCarga = () => {
      if (boletosListos && eventosListos) setCargando(false);
    };
    const manejarError = (errorCarga) => {
      if (!vigente) return;
      setError(errorCarga.message);
      setCargando(false);
    };
    const dejarDeEscucharBoletos = escucharBoletosUsuario(
      user.uid,
      (lista) => {
        if (!vigente) return;
        setBoletos(lista);
        boletosListos = true;
        actualizarCarga();
      },
      manejarError,
    );
    const dejarDeEscucharEventos = escucharEventosPublicos(
      (lista) => {
        if (!vigente) return;
        setEventos(lista);
        eventosListos = true;
        actualizarCarga();
      },
      manejarError,
    );
    return () => {
      vigente = false;
      dejarDeEscucharBoletos();
      dejarDeEscucharEventos();
    };
  }, [user?.uid]);

  const estadosEventos = new Map(eventos.map((evento) => [evento.id, evento.estado]));
  const boletosVisibles = boletos.filter((boleto) =>
    boleto.estado === "vigente"
    && estadosEventos.has(boleto.eventoId)
    && estadosEventos.get(boleto.eventoId) !== "cancelado"
  );

  return (
    <main className="catalogo-page">
      <header className="catalogo-header">
        <div><span className="catalogo-eyebrow">Visitante</span><h1 className="catalogo-title">Mis boletos</h1></div>
      </header>
      {error && <div role="alert" className="catalogo-error">{error}</div>}
      {!user?.uid && <p className="catalogo-demo">Inicia sesión para consultar tus boletos.</p>}
      {cargando && <p className="catalogo-loading">Cargando boletos...</p>}
      <div className="catalogo-grid">
        {boletosVisibles.map((boleto) => (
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
      {user?.uid && !cargando && boletosVisibles.length === 0 && <p className="catalogo-loading">No tienes boletos vigentes.</p>}
    </main>
  );
}
