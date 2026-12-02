import { useState } from "react";
import { CategoriaEvento, validarEvento } from "../logic/evento";
import { convertirImagenADataUrl } from "../logic/imagen";
import { guardarEvento } from "../services/eventos";

const eventoInicial = {
  nombre: "",
  descripcion: "",
  categoria: "",
  imagen: "",
  fecha: "",
  fechaFin: "",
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

export default function FormularioEvento({ creadoPor, onGuardado }) {
  const [evento, setEvento] = useState(eventoInicial);
  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [urlImagen, setUrlImagen] = useState("");
  const [procesandoImagen, setProcesandoImagen] = useState(false);

  function actualizarCampo(event) {
    const { name, value, type, checked } = event.target;
    setEvento((actual) => {
      const actualizado = {
        ...actual,
        [name]: type === "checkbox" ? checked : value,
      };
      if (name === "fecha" && (!actual.fechaFin || actual.fechaFin < value)) {
        actualizado.fechaFin = value;
      }
      return actualizado;
    });
    setError("");
  }

  function actualizarUrlImagen(event) {
    setUrlImagen(event.target.value);
    setEvento((actual) => ({ ...actual, imagen: event.target.value }));
    setError("");
  }

  async function seleccionarImagen(event) {
    const input = event.target;
    const archivo = input.files?.[0];
    input.value = "";
    if (!archivo) return;

    setProcesandoImagen(true);
    setError("");
    try {
      const imagen = await convertirImagenADataUrl(archivo);
      setUrlImagen("");
      setEvento((actual) => ({ ...actual, imagen }));
    } catch (errorImagen) {
      setError(errorImagen.message || "No fue posible procesar la imagen.");
    } finally {
      setProcesandoImagen(false);
    }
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
      await guardarEvento({
        ...evento,
        ...(creadoPor ? { creadoPor } : {}),
        capacidad: evento.capacidadLimitada ? Number(evento.capacidad) : null,
        estado: publicar ? "publicado" : "borrador",
      });
      setEvento(eventoInicial);
      setUrlImagen("");
      onGuardado?.(publicar);
    } catch (errorGuardado) {
      setError(errorGuardado.message || "No fue posible guardar el evento.");
    } finally {
      setGuardando(false);
    }
  }

  return (
    <section className="rounded-md border border-line bg-surface p-6 shadow-sm max-[480px]:p-[18px]">
      <form
        onSubmit={(event) => event.preventDefault()}
        className="grid grid-cols-1 gap-3.5 sm:grid-cols-2"
      >
        <div className="grid gap-1.5 sm:col-span-2">
          <label htmlFor="nombre" className="mb-1.5 block text-[13px] font-semibold text-ink">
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
            className="min-h-[42px] w-full rounded border border-line bg-surface px-3 py-2.5 text-sm text-ink focus:border-accent-dark focus:outline-2 focus:outline-accent-dark"
          />
        </div>

        <div className="grid gap-1.5 sm:col-span-2">
          <label htmlFor="descripcion" className="mb-1.5 block text-[13px] font-semibold text-ink">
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
            className="min-h-[100px] w-full resize-y rounded border border-line bg-surface px-3 py-2.5 text-sm text-ink focus:border-accent-dark focus:outline-2 focus:outline-accent-dark"
          />
        </div>

        <div className="grid gap-1.5 sm:col-span-2">
          <label htmlFor="imagen" className="mb-1.5 block text-[13px] font-semibold text-ink">
            Imagen (opcional)
          </label>
          <input
            type="url"
            name="imagen"
            id="imagen"
            value={urlImagen}
            onChange={actualizarUrlImagen}
            disabled={procesandoImagen || guardando}
            placeholder="https://ejemplo.com/imagen.jpg"
            className="min-h-[42px] w-full rounded border border-line bg-surface px-3 py-2.5 text-sm text-ink focus:border-accent-dark focus:outline-2 focus:outline-accent-dark"
          />
          <span className="text-xs text-muted">Puedes pegar una URL o elegir de tu galería. Las imágenes locales se comprimen y guardan como texto en Firestore (máximo 700 KB).</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={seleccionarImagen}
            disabled={procesandoImagen || guardando}
            aria-label="Seleccionar imagen del evento"
            className="min-h-[42px] w-full rounded border border-line bg-surface px-3 py-2 text-sm text-ink file:mr-3 file:rounded file:border-0 file:bg-paper file:px-3 file:py-2 file:font-semibold file:text-ink"
          />
          {procesandoImagen && <span className="text-xs text-muted">Comprimiendo imagen...</span>}
          {evento.imagen && (
            <img
              src={evento.imagen}
              alt="Vista previa de la imagen del evento"
              className="mt-2 max-h-48 w-full rounded border border-line bg-paper object-contain"
            />
          )}
        </div>

        <div className="grid gap-1.5">
          <label htmlFor="categoria" className="mb-1.5 block text-[13px] font-semibold text-ink">
            Categoría
          </label>
          <select
            name="categoria"
            id="categoria"
            value={evento.categoria}
            onChange={actualizarCampo}
            required
            className="min-h-[42px] w-full rounded border border-line bg-surface px-3 py-2.5 text-sm text-ink focus:border-accent-dark focus:outline-2 focus:outline-accent-dark"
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
          <label htmlFor="ubicacion" className="mb-1.5 block text-[13px] font-semibold text-ink">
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
            className="min-h-[42px] w-full rounded border border-line bg-surface px-3 py-2.5 text-sm text-ink focus:border-accent-dark focus:outline-2 focus:outline-accent-dark"
          />
        </div>

        <div className="grid gap-1.5">
          <label htmlFor="fecha" className="mb-1.5 block text-[13px] font-semibold text-ink">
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
            className="min-h-[42px] w-full rounded border border-line bg-surface px-3 py-2.5 text-sm text-ink focus:border-accent-dark focus:outline-2 focus:outline-accent-dark"
          />
        </div>

        <div className="grid gap-1.5">
          <label htmlFor="horaInicio" className="mb-1.5 block text-[13px] font-semibold text-ink">
            Hora de inicio
          </label>
          <input
            type="time"
            name="horaInicio"
            id="horaInicio"
            value={evento.horaInicio}
            onChange={actualizarCampo}
            required
            className="min-h-[42px] w-full rounded border border-line bg-surface px-3 py-2.5 text-sm text-ink focus:border-accent-dark focus:outline-2 focus:outline-accent-dark"
          />
        </div>

        <div className="grid gap-1.5">
          <label htmlFor="fechaFin" className="mb-1.5 block text-[13px] font-semibold text-ink">
            Fecha de finalización
          </label>
          <input
            type="date"
            name="fechaFin"
            id="fechaFin"
            min={evento.fecha || fechaLocalActual()}
            value={evento.fechaFin}
            onChange={actualizarCampo}
            required
            className="min-h-[42px] w-full rounded border border-line bg-surface px-3 py-2.5 text-sm text-ink focus:border-accent-dark focus:outline-2 focus:outline-accent-dark"
          />
        </div>

        <div className="grid gap-1.5">
          <label htmlFor="horaFin" className="mb-1.5 block text-[13px] font-semibold text-ink">
            Hora de finalización
          </label>
          <input
            type="time"
            name="horaFin"
            id="horaFin"
            value={evento.horaFin}
            onChange={actualizarCampo}
            required
            className="min-h-[42px] w-full rounded border border-line bg-surface px-3 py-2.5 text-sm text-ink focus:border-accent-dark focus:outline-2 focus:outline-accent-dark"
          />
        </div>

        <div className="grid gap-1.5 sm:col-span-2">
          <label className="inline-flex items-center gap-2 text-sm text-ink">
            <input
              type="checkbox"
              name="capacidadLimitada"
              checked={evento.capacidadLimitada}
              onChange={actualizarCampo}
              className="h-4 w-4 accent-accent-dark"
            />
            El evento tiene capacidad limitada
          </label>
        </div>

        {evento.capacidadLimitada && (
          <div className="grid gap-1.5">
            <label htmlFor="capacidad" className="mb-1.5 block text-[13px] font-semibold text-ink">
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
              className="min-h-[42px] w-full rounded border border-line bg-surface px-3 py-2.5 text-sm text-ink focus:border-accent-dark focus:outline-2 focus:outline-accent-dark"
            />
          </div>
        )}

        <div className="flex flex-wrap gap-2.5 sm:col-span-2">
          <button
            type="button"
            onClick={() => guardar(false)}
            disabled={guardando || procesandoImagen}
            className="rounded border border-line bg-surface px-4 py-2.5 font-bold tracking-wide text-ink uppercase transition-colors hover:bg-paper disabled:cursor-wait disabled:opacity-60"
          >Guardar borrador
          </button>
          <button
            type="button"
            onClick={() => guardar(true)}
            disabled={guardando || procesandoImagen}
            className="rounded border border-magenta bg-magenta px-4 py-2.5 font-bold tracking-wide text-white uppercase transition-colors hover:border-magenta-dark hover:bg-magenta-dark disabled:cursor-wait disabled:opacity-60"
          >Publicar evento
          </button>
        </div>
      </form>

      {error && (
        <div role="alert" className="mt-4 rounded-lg bg-red-950/50 px-4 py-3 text-sm text-red-200">
          {error}
        </div>
      )}
    </section>
  );
}