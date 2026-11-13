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
  boxSizing: "border-box",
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
    setEvento((actual) => ({...actual,[name]: type === "checkbox" ? checked : value, }))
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
    <section>
      <form
        onSubmit={(event) => event.preventDefault()}
        style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 240px), 1fr))", gap: "14px" }}
      >
        <input
          type="text"
          name="nombre"
          id="nombre"
          value={evento.nombre}
          onChange={actualizarCampo}
          placeholder="Nombre del evento"
          required
          style={estiloCampo}
        />

        <textarea
          name="descripcion"
          id="descripcion"
          value={evento.descripcion}
          onChange={actualizarCampo}
          placeholder="Descripción"
          rows="4"
          required
          style={{ ...estiloCampo, minHeight: "100px", gridColumn: "1 / -1", resize: "vertical" }}
        />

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

        <input
          type="time"
          name="horaInicio"
          id="horaInicio"
          value={evento.horaInicio}
          onChange={actualizarCampo}
          required
          style={estiloCampo}
        />

        <input
          type="time"
          name="horaFin"
          id="horaFin"
          value={evento.horaFin}
          onChange={actualizarCampo}
          required
          style={estiloCampo}
        />

        <input
          type="text"
          name="ubicacion"
          id="ubicacion"
          value={evento.ubicacion}
          onChange={actualizarCampo}
          placeholder="Ubicación"
          required
          style={estiloCampo}
        />

        <label htmlFor="capacidadLimitada" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <input
            type="checkbox"
            name="capacidadLimitada"
            id="capacidadLimitada"
            checked={evento.capacidadLimitada}
            onChange={actualizarCampo}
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
            placeholder="Capacidad"
            required
            style={estiloCampo}
          />
        )}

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
        <p role="alert" style={{ marginTop: "16px", color: "#913d34", fontSize: "14px" }}>
          {error}
        </p>
      )}
    </section>
  );
}
