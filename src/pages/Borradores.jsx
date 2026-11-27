import { useEffect, useState } from "react";
import FormularioEvento from "../components/FormularioEvento";
import { cargarEvento } from "../services/eventos";
import "../CrearEvento.css";

function obtenerFechaModificacion(evento) {
  return evento.actualizadoEn?.toMillis?.() || evento.creadoEn?.toMillis?.() || 0;
}

export default function Borradores() {
  const [eventos, setEventos] = useState([]);
  const [seleccionado, setSeleccionado] = useState(null);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(true);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let vigente = true;
    cargarEvento()
      .then((lista) => {
        if (!vigente) return;
        const borradores = lista
          .filter((evento) => evento.estado === "borrador")
          .sort((a, b) => obtenerFechaModificacion(b) - obtenerFechaModificacion(a));
        setEventos(borradores);
        setError("");
      })
      .catch((errorCarga) => {
        if (vigente) setError(errorCarga.message || "No fue posible cargar los borradores.");
      })
      .finally(() => {
        if (vigente) setCargando(false);
      });

    return () => {
      vigente = false;
    };
  }, [revision]);

  if (seleccionado) {
    return (
      <main className="crear-evento-page">
        <header className="crear-evento-header">
          <button
            type="button"
            className="formulario-evento__boton formulario-evento__boton--borrador"
            onClick={() => setSeleccionado(null)}
          >
            Volver a borradores
          </button>
          <span className="crear-evento-eyebrow">Edición de borrador</span>
          <h1 className="crear-evento-title">{seleccionado.nombre}</h1>
          <p className="crear-evento-description">
            Actualiza la información o publica el evento cuando esté listo.
          </p>
        </header>
        <FormularioEvento
          key={seleccionado.id}
          eventoExistente={seleccionado}
          onGuardado={() => {
            setSeleccionado(null);
            setCargando(true);
            setRevision((valor) => valor + 1);
          }}
        />
      </main>
    );
  }

  return (
    <main className="crear-evento-page">
      <header className="crear-evento-header">
        <span className="crear-evento-eyebrow">Administración</span>
        <h1 className="crear-evento-title">Borradores</h1>
        <p className="crear-evento-description">
          Los borradores modificados más recientemente aparecen primero.
        </p>
      </header>

      {error && <div role="alert" className="formulario-evento__error">{error}</div>}
      {cargando && <p className="catalogo-loading">Cargando borradores...</p>}
      {!cargando && !error && eventos.length === 0 && (
        <section className="formulario-evento">
          <p className="catalogo-description">
            No hay borradores. Usa “Guardar borrador” al crear un evento para encontrarlo aquí.
          </p>
        </section>
      )}
      <div className="borradores-lista">
        {eventos.map((evento) => (
          <article key={evento.id} className="formulario-evento borrador-card">
            <div>
              <span className="crear-evento-eyebrow">Borrador</span>
              <h2 className="evento-card__titulo">{evento.nombre}</h2>
              <p className="catalogo-description">{evento.descripcion}</p>
              <p className="catalogo-description">
                {evento.fecha || "Fecha pendiente"} · {evento.ubicacion || "Ubicación pendiente"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSeleccionado(evento)}
              className="formulario-evento__boton formulario-evento__boton--publicar"
            >
              Editar borrador
            </button>
          </article>
        ))}
      </div>
    </main>
  );
}
