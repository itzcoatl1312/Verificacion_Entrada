import { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { useEventos } from "../hooks/useEventos";
import { crearBoleto } from "../services/boletos";

export default function Visitante() {
  const { eventos: disponibles, cargando, error: errorEventos } = useEventos();
  const { user } = useAuth();
  const [reservando, setReservando] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");
  const eventos = disponibles.filter((item) => ["activo", "publicado"].includes(item.estado));

  async function reservar(evento) {
    if (!user?.uid) {
      setError("Inicia sesión con una cuenta de visitante para reservar.");
      return;
    }
    setReservando(evento.id);
    setError("");
    setMensaje("");
    try {
      await crearBoleto({ evento });
      setMensaje(`Boleto generado para "${evento.nombre}". Consulta Mis boletos.`);
    } catch (errorReserva) {
      setError(errorReserva.message || "No fue posible reservar el boleto.");
    } finally {
      setReservando("");
    }
  }

  const errorVisible = error || errorEventos;

  return (
    <main className="catalogo-page">
      <header className="catalogo-header">
        <div><span className="catalogo-eyebrow">Visitante</span><h1 className="catalogo-title">Reservar acceso</h1></div>
      </header>
      {errorVisible && <div role="alert" className="catalogo-error">{errorVisible}</div>}
      {mensaje && <div className="catalogo-demo"><strong>{mensaje}</strong></div>}
      {cargando ? (
        <p className="catalogo-loading">Cargando eventos...</p>
      ) : (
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
      )}
      {!cargando && eventos.length === 0 && <p className="catalogo-loading">No hay eventos disponibles para reservar.</p>}
    </main>
  );
}
