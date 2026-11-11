function fechaLegible(fecha) {
  if (!fecha) return "Fecha por confirmar";

  const [anio, mes, dia] = fecha.split("-");
  return new Date(Number(anio), Number(mes) - 1, Number(dia)).toLocaleDateString(
    "es-MX",
    { day: "numeric", month: "long", year: "numeric" },
  );
}

export default function EventCard({
  evento,
  onCancelar,
  cancelando = false,
  mostrarAcciones = false,
}) {
  const cancelado = evento.estado === "cancelado";

  return (
    <article
      style={{
        overflow: "hidden",
        border: "1px solid #e8e3dc",
        borderRadius: "16px",
        background: "#fff",
        boxShadow: "0 8px 26px rgba(48, 40, 59, 0.08)",
        color: "#30283b",
        textAlign: "left",
      }}
    >
      <div
        role="img"
        aria-label="Espacio reservado para la imagen del evento"
        style={{ height: "185px", background: "#eeeaf2" }}
      />
      <div style={{ padding: "20px" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "12px",
          }}
        >
          <span
            style={{
              padding: "6px 10px",
              borderRadius: "20px",
              background: "#f1ebf7",
              color: "#68468e",
              fontSize: "12px",
              fontWeight: "700",
            }}
          >
            {evento.categoria || "Evento"}
          </span>
          <span style={{ color: cancelado ? "#9b514b" : "#47734e", fontSize: "12px" }}>
            {cancelado ? "Cancelado" : "Activo"}
          </span>
        </div>

        <h2 style={{ margin: "14px 0 8px", fontSize: "21px", lineHeight: "1.25" }}>
          {evento.nombre}
        </h2>
        <p style={{ margin: "0 0 18px", color: "#716b75", fontSize: "14px", lineHeight: "1.55" }}>
          {evento.descripcion}
        </p>

        <div
          style={{
            display: "grid",
            gap: "10px",
            paddingTop: "15px",
            borderTop: "1px solid #eeeaf2",
            color: "#49434f",
            fontSize: "13px",
          }}
        >
          <p style={{ margin: 0 }}>
            <strong>Fecha:</strong> {fechaLegible(evento.fecha)}
          </p>
          <p style={{ margin: 0 }}>
            <strong>Horario:</strong> {evento.horaInicio || "—"} – {evento.horaFin || "—"}
          </p>
          <p style={{ margin: 0 }}>
            <strong>Ubicación:</strong> {evento.ubicacion || "Por confirmar"}
          </p>
          {evento.capacidadLimitada && (
            <p style={{ margin: 0 }}>
              <strong>Capacidad:</strong> {evento.capacidad}
            </p>
          )}
        </div>

        {mostrarAcciones && !cancelado && (
          <button
            type="button"
            onClick={onCancelar}
            disabled={cancelando}
            style={{
              marginTop: "18px",
              padding: "9px 13px",
              border: 0,
              borderRadius: "8px",
              background: "#f8e9e7",
              color: "#963e36",
              cursor: cancelando ? "wait" : "pointer",
            }}
          >
            {cancelando ? "Cancelando..." : "Cancelar evento"}
          </button>
        )}
      </div>
    </article>
  );
}
