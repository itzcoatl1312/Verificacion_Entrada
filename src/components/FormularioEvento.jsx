import { useState } from "react";
import { CategoriaEvento, validarEvento } from "../logic/evento";
import { actualizarEvento, guardarEvento } from "../services/eventos";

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
  "w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm text-ink placeholder:text-muted focus:border-accent-dark focus:outline-3 focus:outline-accent-dark/30";

export default function FormularioEvento({ creadoPor, eventoExistente, onGuardado }) {
  const [evento, setEvento] = useState(() => crearValoresIniciales(eventoExistente));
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
    try {
      const datosEvento = {
        ...evento,
        ...(creadoPor ? { creadoPor } : {}),
        capacidad: evento.capacidadLimitada ? Number(evento.capacidad) : null,
        estado: publicar ? "publicado" : "borrador",
      };
      if (eventoExistente?.id) {
        await actualizarEvento(eventoExistente.id, datosEvento);
      } else {
        await guardarEvento(datosEvento);
      }
      setEvento(eventoInicial);
      onGuardado?.(publicar);
    } catch (errorGuardado) {
      setError(errorGuardado.message || "No fue posible guardar el evento.");
    } finally {
      setGuardando(false);
    }
  }

  return (
    <section className="rounded-2xl border border-line bg-surface p-5 shadow-sm sm:p-6">
      <form
        onSubmit={(event) => event.preventDefault()}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2"
      >
        <div className="grid gap-1.5 sm:col-span-2">
          <label htmlFor="nombre" className="text-sm font-semibold text-ink">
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
            className={claseControl}
          />
        </div>

        <div className="grid gap-1.5 sm:col-span-2">
          <label htmlFor="descripcion" className="text-sm font-semibold text-ink">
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
            className={`${claseControl} min-h-[104px] resize-y`}
          />
        </div>

        <div className="grid gap-1.5 sm:col-span-2">
          <label htmlFor="imagen" className="text-sm font-semibold text-ink">
            Imagen (opcional)
          </label>
          <input
            type="url"
            name="imagen"
            id="imagen"
            value={evento.imagen}
            onChange={actualizarCampo}
            placeholder="https://ejemplo.com/imagen.jpg"
            className={claseControl}
          />
        </div>

        <div className="grid gap-1.5">
          <label htmlFor="categoria" className="text-sm font-semibold text-ink">
            Categoría
          </label>
          <select
            name="categoria"
            id="categoria"
            value={evento.categoria}
            onChange={actualizarCampo}
            required
            className={claseControl}
          >
            <option value="">Selecciona una categoría</option>
            {CategoriaEvento.map((categoria) => (
              <option key={categoria} value={categoria}>
                {categoria}
              </option>
            ))}
          </select>
        </div>

        <div className="grid gap-1.5">
          <label htmlFor="ubicacion" className="text-sm font-semibold text-ink">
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
            className={claseControl}
          />
        </div>

        <div className="grid gap-1.5">
          <label htmlFor="fecha" className="text-sm font-semibold text-ink">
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
            className={claseControl}
          />
        </div>

        <div className="grid gap-1.5">
          <label htmlFor="horaInicio" className="text-sm font-semibold text-ink">
            Hora de inicio
          </label>
          <input
            type="time"
            name="horaInicio"
            id="horaInicio"
            value={evento.horaInicio}
            onChange={actualizarCampo}
            required
            className={claseControl}
          />
        </div>

        <div className="grid gap-1.5">
          <label htmlFor="horaFin" className="text-sm font-semibold text-ink">
            Hora de finalización
          </label>
          <input
            type="time"
            name="horaFin"
            id="horaFin"
            value={evento.horaFin}
            onChange={actualizarCampo}
            required
            className={claseControl}
          />
        </div>

        <div className="sm:col-span-2">
          <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-ink">
            <input
              type="checkbox"
              name="capacidadLimitada"
              checked={evento.capacidadLimitada}
              onChange={actualizarCampo}
              className="h-4 w-4 rounded border-line accent-magenta"
            />
            El evento tiene capacidad limitada
          </label>
        </div>

        {evento.capacidadLimitada && (
          <div className="grid gap-1.5">
            <label htmlFor="capacidad" className="text-sm font-semibold text-ink">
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
              className={claseControl}
            />
          </div>
        )}

        <div className="mt-2 flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => guardar(false)}
            disabled={guardando}
            className="cursor-pointer rounded-lg border border-magenta bg-surface px-4 py-2.5 text-sm font-semibold text-accent transition-colors hover:bg-surface-raised disabled:cursor-not-allowed disabled:opacity-60"
          >
            Guardar borrador
          </button>
          <button
            type="button"
            onClick={() => guardar(true)}
            disabled={guardando}
            className="cursor-pointer rounded-lg border-0 bg-magenta px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-magenta-dark disabled:cursor-not-allowed disabled:opacity-60"
          >
            Publicar evento
          </button>
        </div>
      </form>

      {error && (
        <div
          role="alert"
          className="mt-4 rounded-xl bg-red-950/50 p-3.5 text-sm font-medium text-red-200"
        >
          {error}
        </div>
      )}
    </section>
  );
}