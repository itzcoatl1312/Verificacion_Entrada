import { useEffect, useState } from "react";
import { cargarEvento } from "../services/eventos";
import { crearBoleto } from "../services/boletos";

export default function Visitante() {
  const [eventos, setEventos] = useState([]);
  const [nombre, setNombre] = useState(localStorage.getItem("visitanteNombre") || "");
  const [reservando, setReservando] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    cargarEvento()
      .then((lista) => setEventos(lista.filter((item) => ["activo", "publicado"].includes(item.estado))))
      .catch((errorCarga) => setError(errorCarga.message));
  }, []);

  async function reservar(evento) {
    if (!nombre.trim()) {
      setError("Escribe tu nombre antes de reservar.");
      return;
    }
    setReservando(evento.id); setError(""); setMensaje("");
    localStorage.setItem("visitanteNombre", nombre.trim());
    try {
      await crearBoleto({ evento, usuarioId: nombre.trim() });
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
      <div className="formulario-evento pagina-seccion">
        <label className="formulario-evento__etiqueta" htmlFor="visitanteNombre">Nombre del visitante</label>
        <input id="visitanteNombre" value={nombre} onChange={(event) => setNombre(event.target.value)} className="formulario-evento__control" />
      </div>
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
