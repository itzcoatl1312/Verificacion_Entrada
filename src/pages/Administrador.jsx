import { useCallback, useEffect, useState } from "react";
import { activarEvento, cancelarEvento, finalizarEvento, publicarEvento } from "../services/eventos";
import { cargarValidaciones } from "../services/validaciones";
import { obtenerAccionesEvento } from "../logic/evento";
import { useEventos } from "../hooks/useEventos";

export default function Administrador() {
  const { eventos, cargando, error: errorEventos, recargar } = useEventos({
    incluirPrivados: true,
  });
  const [historial, setHistorial] = useState([]);
  const [error, setError] = useState("");
  const [actualizandoEvento, setActualizandoEvento] = useState("");

  const cargarHistorial = useCallback(async () => {
    try {
      setHistorial(await cargarValidaciones());
    } catch (errorCarga) {
      setError(errorCarga.message || "No fue posible cargar el historial.");
    }
  }, []);

  useEffect(() => {
    let vigente = true;
    cargarValidaciones()
      .then((lista) => {
        if (vigente) setHistorial(lista);
      })
      .catch((errorCarga) => {
        if (vigente) setError(errorCarga.message || "No fue posible cargar el historial.");
      });
    return () => {
      vigente = false;
    };
  }, []);

  async function cambiarEstadoEvento(evento, estado) {
    try {
      setError("");
      setActualizandoEvento(evento.id);
      if (estado === "publicado") await publicarEvento(evento.id);
      if (estado === "activo") await activarEvento(evento.id);
      if (estado === "finalizado") await finalizarEvento(evento.id);
      if (estado === "cancelado") await cancelarEvento(evento.id);
      await recargar();
      await cargarHistorial();
    } catch (errorCambio) {
      setError(errorCambio.message || "No fue posible actualizar el evento.");
    } finally {
      setActualizandoEvento("");
    }
  }

  const errorVisible = error || errorEventos;

  return (
    <main className="crear-evento-page">
      <header className="crear-evento-header">
        <span className="crear-evento-eyebrow">Administración</span>
        <h1 className="crear-evento-title">Panel administrativo</h1>
        <p className="crear-evento-description">
          La administración de cuentas y roles se realiza directamente en Firebase.
        </p>
      </header>

      {errorVisible && <div role="alert" className="formulario-evento__error">{errorVisible}</div>}

      <section className="formulario-evento pagina-seccion">
        <h2 className="evento-card__titulo">Eventos</h2>
        {cargando && <p className="catalogo-loading">Cargando eventos...</p>}
        {eventos.map((item) => (
          <div key={item.id} className="evento-card__detalle admin-fila admin-fila-evento">
            <span>{item.nombre} — {item.estado}</span>
            <span className="admin-acciones">
              {obtenerAccionesEvento(item.estado).map((accion) => (
                <button
                  key={accion.estado}
                  type="button"
                  onClick={() => cambiarEstadoEvento(item, accion.estado)}
                  disabled={actualizandoEvento === item.id}
                  className={accion.estado === "cancelado" ? "evento-card__cancelar admin-boton" : "formulario-evento__boton formulario-evento__boton--borrador"}
                >
                  {accion.etiqueta}
                </button>
              ))}
            </span>
          </div>
        ))}
        {!cargando && eventos.length === 0 && <p className="catalogo-description">Todavía no hay eventos registrados.</p>}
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
