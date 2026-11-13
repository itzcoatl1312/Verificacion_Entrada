import { useState } from "react";
import { CategoriaEvento, validarEvento } from "../logic/evento";
import { guardarEvento } from "../services/eventos";

const estiloCampo = {
  width: "100%",
  minHeight: "42px",
  padding: "10px 12px",
  border: "1px solid #dcd6e2",
  borderRadius: "8px",
  background: "#fff",
  color: "#30283b",
  font: "inherit",
  fontSize: "14px",
  boxSizing: "border-box",
};

const estiloEtiqueta = {
  display: "block",
  marginBottom: "6px",
  color: "#30283b",
  fontSize: "13px",
  fontWeight: "600",
};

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

export default function FormularioEvento({ creadoPor, onGuardado }) {
  const [evento, setEvento] = useState(eventoInicial);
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
    <section
      style={{
        background: "#fff",
        border: "1px solid #e8e3dc",
        borderRadius: "12px",
        padding: "24px",
        boxShadow: "0 2px 4px rgba(0, 0, 0, 0.02)",
      }}
    >
      <form
        onSubmit={(event) => event.preventDefault()}
        style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 240px), 1fr))", gap: "14px" }}
      >
        <div style={{ gridColumn: "1 / -1" }}>
          <label htmlFor="nombre" style={estiloEtiqueta}>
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
            style={estiloCampo}
          />
        </div>

        <div style={{ gridColumn: "1 / -1" }}>
          <label htmlFor="descripcion" style={estiloEtiqueta}>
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
            style={{ ...estiloCampo, minHeight: "100px", resize: "vertical" }}
          />
        </div>

        <div>
          <label htmlFor="categoria" style={estiloEtiqueta}>
            Categoría
          </label>
          <select
            name="categoria"
            id="categoria"
            value={evento.categoria}
            onChange={actualizarCampo}
            required
            style={estiloCampo}
          >
            <option value="">Selecciona una categoría</option>
            {CategoriaEvento.map((categoria) => (
              <option key={categoria} value={categoria}>
                {categoria}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="ubicacion" style={estiloEtiqueta}>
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
            style={estiloCampo}
          />
        </div>

        <div>
          <label htmlFor="fecha" style={estiloEtiqueta}>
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
            style={estiloCampo}
          />
        </div>

        <div style={{ gridColumn: "1 / -1", display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={() => guardar(false)}
            disabled={guardando}
            style={{ padding: "10px 16px", border: "1px solid #7651a5", borderRadius: "8px", background: "#fff", color: "#7651a5", fontWeight: "700", cursor: guardando ? "wait" : "pointer" }}
          >Guardar borrador
          </button>
          <button
            type="button"
            onClick={() => guardar(true)}
            disabled={guardando}
            style={{ padding: "10px 16px", border: 0, borderRadius: "8px", background: "#7651a5", color: "#fff", fontWeight: "700", cursor: guardando ? "wait" : "pointer" }}
          >Publicar evento
          </button>
        </div>
      </form>

      {error && (
        <div
          role="alert"
          style={{
            marginTop: "16px",
            padding: "12px 16px",
            background: "#fde8e8",
            color: "#9b1c1c",
            borderRadius: "8px",
            fontSize: "14px",
          }}
        >
          {error}
        </div>
      )}
    </section>
  );
}