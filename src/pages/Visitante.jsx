import { useEffect, useState } from "react";
import { cargarEventosDisponibles } from "../services/eventos";
import { crearBoleto } from "../services/boletos";
import { useAuth } from "../hooks/useAuth";

export default function Visitante() {
  const { user, profile } = useAuth();
  const [eventos, setEventos] = useState([]);
  const [reservando, setReservando] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let vigente = true;
    cargarEventosDisponibles()
      .then((lista) => {
        if (vigente) setEventos(lista);
      })
      .catch((errorCarga) => {
        if (vigente) setError(errorCarga.message);
      });
    return () => {
      vigente = false;
    };
  }, []);

  async function reservar(evento) {
    if (!user?.uid) {
      setError("Inicia sesión como visitante para reservar.");
      return;
    }
    setReservando(evento.id); setError(""); setMensaje("");
    try {
      await crearBoleto({ evento, usuarioId: user.uid });
      setMensaje(`Boleto generado para "${evento.nombre}". Consulta Mis boletos.`);
    } catch (errorReserva) { setError(errorReserva.message); }
    finally { setReservando(""); }
  }

  return (
    <main className="catalogo-page">
      <header className="catalogo-header">
        <div><span className="catalogo-eyebrow">Visitante</span><h1 className="catalogo-title">Reservar acceso</h1></div>
      </header>
      {error && <div role="alert" className="catalogo-error">{error}</div>}
      {mensaje && <div className="catalogo-demo"><strong>{mensaje}</strong></div>}
      <p className="catalogo-description">
        Reservando como {profile?.nombre || user?.email || "visitante"}.
      </p>
      <div className="catalogo-grid">
        {eventos.map((evento) => (
          <article key={evento.id} className="catalogo-card">
            <div className="evento-card">
              <div className="evento-card__imagen">{evento.categoria || "Evento"}</div>
              <div className="evento-card__contenido">
                <span className="evento-card__categoria">{evento.categoria || "General"}</span>
                <h2 className="evento-card__titulo">{evento.nombre}</h2>
                <p className="evento-card__descripcion">{evento.descripcion}</p>
                <button type="button" onClick={() => reservar(evento)} disabled={reservando === evento.id} className="formulario-evento__boton formulario-evento__boton--publicar">
                  {reservando === evento.id ? "Generando..." : "Reservar boleto"}
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
      {eventos.length === 0 && <p className="catalogo-loading">No hay eventos disponibles para reservar.</p>}
    </main>
  );
}
