import { useEffect, useState } from "react";
import { activarEvento, cargarEvento, cancelarEvento, finalizarEvento } from "../services/eventos";
import { cargarValidaciones } from "../services/validaciones";

export default function Administrador() {
  const [eventos, setEventos] = useState([]);
  const [historial, setHistorial] = useState([]);
  const [error, setError] = useState("");

  async function cargar() {
    setError("");
    try {
      const [listaEventos, listaValidaciones] = await Promise.all([cargarEvento(), cargarValidaciones()]);
      setEventos(listaEventos);
      setHistorial(listaValidaciones);
    } catch (errorCarga) {
      setError(errorCarga.message || "No fue posible cargar la información.");
    }
  }

  useEffect(() => {
    Promise.all([cargarEvento(), cargarValidaciones()])
      .then(([listaEventos, listaValidaciones]) => {
        setEventos(listaEventos);
        setHistorial(listaValidaciones);
      })
      .catch((errorCarga) => setError(errorCarga.message || "No fue posible cargar la información."));
  }, []);

  async function cambiarEstadoEvento(evento, accion) {
    try {
      if (accion === "activar") await activarEvento(evento.id);
      if (accion === "finalizar") await finalizarEvento(evento.id);
      if (accion === "cancelar") await cancelarEvento(evento.id);
      await cargar();
    } catch (errorCambio) { setError(errorCambio.message); }
  }

  return (
    <main className="crear-evento-page">
      <header className="crear-evento-header">
        <span className="crear-evento-eyebrow">Administración</span>
        <h1 className="crear-evento-title">Panel administrativo</h1>
        <p className="crear-evento-description">
          La administración de cuentas y roles se realiza directamente en Firebase.
        </p>
      </header>

      {error && <div role="alert" className="formulario-evento__error">{error}</div>}

      <section className="formulario-evento pagina-seccion">
        <h2 className="evento-card__titulo">Eventos</h2>
        {eventos.map((item) => (
          <div key={item.id} className="evento-card__detalle admin-fila admin-fila-evento">
            <span>{item.nombre} — {item.estado}</span>
            <span className="admin-acciones">
              {item.estado !== "activo" && <button type="button" onClick={() => cambiarEstadoEvento(item, "activar")} className="formulario-evento__boton formulario-evento__boton--borrador">Activar</button>}
              {item.estado !== "finalizado" && <button type="button" onClick={() => cambiarEstadoEvento(item, "finalizar")} className="formulario-evento__boton formulario-evento__boton--borrador">Finalizar</button>}
              {item.estado !== "cancelado" && <button type="button" onClick={() => cambiarEstadoEvento(item, "cancelar")} className="evento-card__cancelar admin-boton">Cancelar</button>}
            </span>
          </div>
        ))}
      </section>

      <section className="formulario-evento">
        <h2 className="evento-card__titulo">Historial de accesos</h2>
        {historial.map((item) => (
          <div key={item.id} className="evento-card__detalle admin-fila admin-fila-historial">
            <strong>{item.resultado === "autorizado" ? "Acceso autorizado" : "Acceso rechazado"}</strong>
            <span>{item.eventoNombre || "Código desconocido"} — {item.motivo || "Sin rechazo"}</span>
          </div>
        ))}
        {historial.length === 0 && <p className="catalogo-description">Todavía no hay intentos registrados.</p>}
      </section>
    </main>
  );
}
