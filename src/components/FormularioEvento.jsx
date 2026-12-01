import { useState } from "react";
import { CategoriaEvento, validarEvento } from "../logic/evento";
import { guardarEvento } from "../services/eventos";

const eventoInicial = {
  nombre: "",
  descripcion: "",
  categoria: "",
  imagen: "",
  fecha: "",
  horaInicio: "",
  horaFin: "",
  ubicacion: "",
  capacidadLimitada: false,
  capacidad: "",
};

function fechaLocalActual() {
  const fecha = new Date();
  fecha.setMinutes(fecha.getMinutes() - fecha.getTimezoneOffset());
  return fecha.toISOString().slice(0, 10);
}

<<<<<<< Updated upstream
export default function FormularioEvento({ creadoPor, onGuardado }) {
  const [evento, setEvento] = useState(eventoInicial);
=======
function crearValoresIniciales(eventoExistente) {
  if (!eventoExistente) return eventoInicial;
  return {
    nombre: eventoExistente.nombre || "",
    descripcion: eventoExistente.descripcion || "",
    categoria: eventoExistente.categoria || "",
    imagen: eventoExistente.imagen || "",
    fecha: eventoExistente.fecha || "",
    horaInicio: eventoExistente.horaInicio || "",
    horaFin: eventoExistente.horaFin || "",
    ubicacion: eventoExistente.ubicacion || "",
    capacidadLimitada: eventoExistente.capacidadLimitada === true,
    capacidad: eventoExistente.capacidad ?? "",
  };
}

const claseControl =
  "w-full rounded-lg border border-[#d9d3df] bg-[#f3eef8] px-3 py-2.5 text-sm text-[#30283b] placeholder:text-[#9a93a3] focus:border-[#68468e] focus:outline-3 focus:outline-[#68468e]/15";

export default function FormularioEvento({ creadoPor, eventoExistente, onGuardado }) {
  const [evento, setEvento] = useState(() => crearValoresIniciales(eventoExistente));
>>>>>>> Stashed changes
  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState(false);

  function actualizarCampo(event) {
    const { name, value, type, checked } = event.target;
    setEvento((actual) => ({
      ...actual,
      [name]: type === "checkbox" ? checked : value,
    }));
    setError("");
  }

  async function guardar(publicar) {
    const resultado = validarEvento(evento);
    if (!resultado.valido) {
      setError(resultado.errores.join(". "));
      return;
    }
    setGuardando(true);
    setError("");
    try {await guardarEvento({...evento,...(creadoPor ? { creadoPor } : {}),capacidad: evento.capacidadLimitada ? Number(evento.capacidad) : null,
        estado: publicar ? "publicado" : "borrador",
      });
      setEvento(eventoInicial);
      onGuardado?.(publicar);
    } catch (errorGuardado) {
      setError(errorGuardado.message || "No fue posible guardar el evento.");
    } finally {
      setGuardando(false);
    }
  }

  return (
<<<<<<< Updated upstream
    <section className="formulario-evento">
=======
    <section className="rounded-2xl border border-[#cfc4dc] bg-[#f3eef8] p-5 shadow-sm sm:p-6">
>>>>>>> Stashed changes
      <form
        onSubmit={(event) => event.preventDefault()}
        className="formulario-evento__grid"
      >
        <div className="formulario-evento__campo formulario-evento__campo--completo">
          <label htmlFor="nombre" className="formulario-evento__etiqueta">
            Nombre del evento
          </label>
          <input
            type="text"
            name="nombre"
            id="nombre"
            value={evento.nombre}
            onChange={actualizarCampo}
            placeholder="Ej. Concierto de bienvenida"
            required
            className="formulario-evento__control"
          />
        </div>

        <div className="formulario-evento__campo formulario-evento__campo--completo">
          <label htmlFor="descripcion" className="formulario-evento__etiqueta">
            Descripción
          </label>
          <textarea
            name="descripcion"
            id="descripcion"
            value={evento.descripcion}
            onChange={actualizarCampo}
            placeholder="Describe brevemente de qué trata el evento..."
            rows="4"
            required
            className="formulario-evento__control formulario-evento__control--descripcion"
          />
        </div>

        <div className="formulario-evento__campo formulario-evento__campo--completo">
          <label htmlFor="imagen" className="formulario-evento__etiqueta">
            Imagen (opcional)
          </label>
          <input
            type="url"
            name="imagen"
            id="imagen"
            value={evento.imagen}
            onChange={actualizarCampo}
            placeholder="https://ejemplo.com/imagen.jpg"
            className="formulario-evento__control"
          />
        </div>

        <div className="formulario-evento__campo">
          <label htmlFor="categoria" className="formulario-evento__etiqueta">
            Categoría
          </label>
          <select
            name="categoria"
            id="categoria"
            value={evento.categoria}
            onChange={actualizarCampo}
            required
            className="formulario-evento__control"
          >
            <option value="">Selecciona una categoría</option>
            {CategoriaEvento.map((categoria) => (
              <option key={categoria} value={categoria}>
                {categoria}
              </option>
            ))}
          </select>
        </div>

        <div className="formulario-evento__campo">
          <label htmlFor="ubicacion" className="formulario-evento__etiqueta">
            Ubicación
          </label>
          <input
            type="text"
            name="ubicacion"
            id="ubicacion"
            value={evento.ubicacion}
            onChange={actualizarCampo}
            placeholder="Ej. Auditorio Ibero"
            required
            className="formulario-evento__control"
          />
        </div>

        <div className="formulario-evento__campo">
          <label htmlFor="fecha" className="formulario-evento__etiqueta">
            Fecha
          </label>
          <input
            type="date"
            name="fecha"
            id="fecha"
            min={fechaLocalActual()}
            value={evento.fecha}
            onChange={actualizarCampo}
            required
            className="formulario-evento__control"
          />
        </div>

        <div className="formulario-evento__campo">
          <label htmlFor="horaInicio" className="formulario-evento__etiqueta">
            Hora de inicio
          </label>
          <input
            type="time"
            name="horaInicio"
            id="horaInicio"
            value={evento.horaInicio}
            onChange={actualizarCampo}
            required
            className="formulario-evento__control"
          />
        </div>

        <div className="formulario-evento__campo">
          <label htmlFor="horaFin" className="formulario-evento__etiqueta">
            Hora de finalización
          </label>
          <input
            type="time"
            name="horaFin"
            id="horaFin"
            value={evento.horaFin}
            onChange={actualizarCampo}
            required
            className="formulario-evento__control"
          />
        </div>

        <div className="formulario-evento__campo formulario-evento__campo--completo">
          <label className="formulario-evento__opcion">
            <input
              type="checkbox"
              name="capacidadLimitada"
              checked={evento.capacidadLimitada}
              onChange={actualizarCampo}
            />
            El evento tiene capacidad limitada
          </label>
        </div>

        {evento.capacidadLimitada && (
          <div className="formulario-evento__campo">
            <label htmlFor="capacidad" className="formulario-evento__etiqueta">
              Capacidad de asistentes
            </label>
            <input
              type="number"
              name="capacidad"
              id="capacidad"
              min="1"
              step="1"
              value={evento.capacidad}
              onChange={actualizarCampo}
              required
              className="formulario-evento__control"
            />
          </div>
        )}

        <div className="formulario-evento__acciones">
          <button
            type="button"
            onClick={() => guardar(false)}
            disabled={guardando}
<<<<<<< Updated upstream
            className="formulario-evento__boton formulario-evento__boton--borrador"
          >Guardar borrador
=======
            className="cursor-pointer rounded-lg border border-[#68468e] bg-[#f3eef8] px-4 py-2.5 text-sm font-semibold text-[#68468e] transition-colors hover:bg-[#e4d9f0] disabled:cursor-not-allowed disabled:opacity-60"
          >
            Guardar borrador
>>>>>>> Stashed changes
          </button>
          <button
            type="button"
            onClick={() => guardar(true)}
            disabled={guardando}
<<<<<<< Updated upstream
            className="formulario-evento__boton formulario-evento__boton--publicar"
          >Publicar evento
=======
            className="cursor-pointer rounded-lg border-0 bg-[#1f1a2b] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#3a2d54] disabled:cursor-not-allowed disabled:opacity-60"
          >
            Publicar evento
>>>>>>> Stashed changes
          </button>
        </div>
      </form>

      {error && (
        <div role="alert" className="formulario-evento__error">
          {error}
        </div>
      )}
    </section>
  );
}