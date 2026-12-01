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
<<<<<<< Updated upstream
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
=======
    <main className="mx-auto max-w-[1040px] px-4 py-6">
      <header className="mb-4">
        <span className="inline-block rounded-md bg-[#e4d9f0] px-2.5 py-1 text-xs font-bold tracking-[0.06em] text-[#68468e] uppercase">
          Visitante
        </span>
        <h1 className="mt-2 text-2xl font-bold text-[#30283b] sm:text-3xl">
          Reservar acceso
        </h1>
      </header>

      {error && (
        <div
          role="alert"
          className="mb-4 rounded-xl bg-[#fff0ef] p-4 text-sm font-medium text-[#a12e29]"
        >
          {error}
        </div>
      )}

      {mensaje && (
        <div className="mb-4 rounded-xl border border-[#cfc4dc] bg-[#f3eef8] p-4 text-sm font-medium text-[#30283b]">
          <strong>{mensaje}</strong>
        </div>
      )}

      <p className="mb-6 text-sm text-[#716b78]">
        Reservando como {profile?.nombre || user?.email || "visitante"}.
      </p>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {eventos.map((evento) => (
          <article
            key={evento.id}
            className="flex flex-col overflow-hidden rounded-2xl border border-[#cfc4dc] bg-[#f3eef8] shadow-sm"
          >
            <div className="flex h-36 w-full items-center justify-center bg-[#ddd0ec] px-4 text-center text-sm font-bold text-[#68468e]">
              {evento.categoria || "Evento"}
            </div>
            <div className="flex flex-1 flex-col p-5">
              <span className="inline-block w-fit rounded-md bg-[#e4d9f0] px-2.5 py-1 text-[11px] font-bold tracking-[0.06em] text-[#68468e] uppercase">
                {evento.categoria || "General"}
              </span>
              <h2 className="mt-2.5 text-lg font-bold text-[#30283b]">
                {evento.nombre}
              </h2>
              <p className="mt-1.5 flex-1 text-sm leading-relaxed text-[#716b78]">
                {evento.descripcion}
              </p>
              <button
                type="button"
                onClick={() => reservar(evento)}
                disabled={reservando === evento.id}
                className="mt-4 w-full cursor-pointer rounded-lg border-0 bg-[#1f1a2b] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#3a2d54] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {reservando === evento.id ? "Generando..." : "Reservar boleto"}
              </button>
>>>>>>> Stashed changes
            </div>
          </article>
        ))}
      </div>
<<<<<<< Updated upstream
      {eventos.length === 0 && <p className="catalogo-loading">No hay eventos disponibles para reservar.</p>}
=======

      {eventos.length === 0 && (
        <p className="mt-4 rounded-xl border border-[#cfc4dc] bg-[#f3eef8] p-6 text-sm font-medium text-[#68468e]">
          No hay eventos disponibles para reservar.
        </p>
      )}
>>>>>>> Stashed changes
    </main>
  );
}
