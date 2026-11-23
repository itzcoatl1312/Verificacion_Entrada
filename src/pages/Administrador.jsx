import { useEffect, useState } from "react";
import { actualizarEstadoUsuario, cargarUsuarios, registrarUsuario } from "../services/usuarios";
import { activarEvento, cargarEvento, cancelarEvento, finalizarEvento } from "../services/eventos";
import { cargarValidaciones } from "../services/validaciones";

export default function Administrador() {
  const [usuarios, setUsuarios] = useState([]);
  const [eventos, setEventos] = useState([]);
  const [historial, setHistorial] = useState([]);
  const [usuario, setUsuario] = useState({ nombre: "", correo: "", identificacion: "", rol: "visitante", estado: true });
  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState(false);

  async function cargar() {
    setError("");
    try {
      const [listaUsuarios, listaEventos, listaValidaciones] = await Promise.all([cargarUsuarios(), cargarEvento(), cargarValidaciones()]);
      setUsuarios(listaUsuarios);
      setEventos(listaEventos);
      setHistorial(listaValidaciones);
    } catch (errorCarga) {
      setError(errorCarga.message || "No fue posible cargar la información.");
    }
  }

  useEffect(() => {
    Promise.all([cargarUsuarios(), cargarEvento(), cargarValidaciones()])
      .then(([listaUsuarios, listaEventos, listaValidaciones]) => {
        setUsuarios(listaUsuarios);
        setEventos(listaEventos);
        setHistorial(listaValidaciones);
      })
      .catch((errorCarga) => setError(errorCarga.message || "No fue posible cargar la información."));
  }, []);

  function actualizarCampo(event) {
    const { name, value, type, checked } = event.target;
    setUsuario((actual) => ({ ...actual, [name]: type === "checkbox" ? checked : value }));
  }

  async function registrar(event) {
    event.preventDefault();
    setGuardando(true); setError("");
    try {
      await registrarUsuario(usuario);
      setUsuario({ nombre: "", correo: "", identificacion: "", rol: "visitante", estado: true });
      await cargar();
    } catch (errorRegistro) { setError(errorRegistro.message); }
    finally { setGuardando(false); }
  }

  async function cambiarEstadoUsuario(item) {
    try { await actualizarEstadoUsuario(item.id, !item.estado); await cargar(); }
    catch (errorCambio) { setError(errorCambio.message); }
  }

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
      </header>

      {error && <div role="alert" className="formulario-evento__error">{error}</div>}

      <section className="formulario-evento pagina-seccion">
        <h2 className="evento-card__titulo">Registrar usuario</h2>
        <form onSubmit={registrar} className="formulario-evento__grid">
          <div className="formulario-evento__campo">
            <label className="formulario-evento__etiqueta" htmlFor="nombreUsuario">Nombre</label>
            <input id="nombreUsuario" name="nombre" value={usuario.nombre} onChange={actualizarCampo} required className="formulario-evento__control" />
          </div>
          <div className="formulario-evento__campo">
            <label className="formulario-evento__etiqueta" htmlFor="correoUsuario">Correo</label>
            <input id="correoUsuario" type="email" name="correo" value={usuario.correo} onChange={actualizarCampo} className="formulario-evento__control" />
          </div>
          <div className="formulario-evento__campo">
            <label className="formulario-evento__etiqueta" htmlFor="identificacionUsuario">Identificación</label>
            <input id="identificacionUsuario" name="identificacion" value={usuario.identificacion} onChange={actualizarCampo} className="formulario-evento__control" />
          </div>
          <div className="formulario-evento__campo">
            <label className="formulario-evento__etiqueta" htmlFor="rolUsuario">Rol</label>
            <select id="rolUsuario" name="rol" value={usuario.rol} onChange={actualizarCampo} className="formulario-evento__control">
              <option value="visitante">Visitante</option>
              <option value="validador">Validador</option>
              <option value="administrador">Administrador</option>
            </select>
          </div>
          <label className="formulario-evento__opcion formulario-evento__campo--completo">
            <input type="checkbox" name="estado" checked={usuario.estado} onChange={actualizarCampo} /> Usuario activo
          </label>
          <div className="formulario-evento__acciones"><button disabled={guardando} className="formulario-evento__boton formulario-evento__boton--publicar">{guardando ? "Guardando..." : "Registrar usuario"}</button></div>
        </form>
      </section>

      <section className="formulario-evento pagina-seccion">
        <h2 className="evento-card__titulo">Usuarios</h2>
        {usuarios.map((item) => (
          <div key={item.id} className="evento-card__detalle admin-fila">
            <span>{item.nombre} — {item.rol} — {item.estado ? "Activo" : "Inactivo"}</span>
            <button type="button" onClick={() => cambiarEstadoUsuario(item)} className="evento-card__cancelar admin-boton">{item.estado ? "Desactivar" : "Activar"}</button>
          </div>
        ))}
      </section>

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
