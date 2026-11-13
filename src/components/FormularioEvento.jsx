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

  async function enviarFormulario(event) {
    event.preventDefault();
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
      });
      setEvento(eventoInicial);
      onGuardado?.();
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
        onSubmit={enviarFormulario}
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))",
          gap: "18px",
        }}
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

        <div>
          <label htmlFor="horaInicio" style={estiloEtiqueta}>
            Hora de inicio
          </label>
          <input
            type="time"
            name="horaInicio"
            id="horaInicio"
            value={evento.horaInicio}
            onChange={actualizarCampo}
            required
            style={estiloCampo}
          />
        </div>

        <div>
          <label htmlFor="horaFin" style={estiloEtiqueta}>
            Hora de fin
          </label>
          <input
            type="time"
            name="horaFin"
            id="horaFin"
            value={evento.horaFin}
            onChange={actualizarCampo}
            required
            style={estiloCampo}
          />
        </div>

        <div
          style={{
            gridColumn: "1 / -1",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "16px",
            paddingTop: "16px",
            marginTop: "4px",
            borderTop: "1px solid #f2ede4",
          }}
        >
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "16px" }}>
            <label
              htmlFor="capacidadLimitada"
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                color: "#30283b",
                fontSize: "14px",
                fontWeight: "500",
                cursor: "pointer",
              }}
            >
              <input
                type="checkbox"
                name="capacidadLimitada"
                id="capacidadLimitada"
                checked={evento.capacidadLimitada}
                onChange={actualizarCampo}
                style={{ width: "16px", height: "16px", accentColor: "#68468e" }}
              />
              Capacidad limitada
            </label>

            {evento.capacidadLimitada && (
              <input
                type="number"
                name="capacidad"
                id="capacidad"
                min="1"
                step="1"
                value={evento.capacidad}
                onChange={actualizarCampo}
                placeholder="Número de lugares"
                required
                style={{ ...estiloCampo, width: "180px" }}
              />
            )}
          </div>

          <button
            type="submit"
            disabled={guardando}
            style={{
              minHeight: "42px",
              padding: "10px 24px",
              border: 0,
              borderRadius: "8px",
              background: "#68468e",
              color: "#fff",
              fontWeight: "600",
              fontSize: "14px",
              cursor: guardando ? "wait" : "pointer",
            }}
          >
            {guardando ? "Guardando..." : "Guardar evento"}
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