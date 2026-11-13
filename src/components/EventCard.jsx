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
        display: "flex",
        flexDirection: "column",
        height: "100%",
        background: "#fff",
        color: "#30283b",
        textAlign: "left",
      }}
    >
      <div
        style={{
          height: "130px",
          background: "linear-gradient(135deg, #f1ebf7 0%, #e2d6ec 100%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#68468e",
          fontSize: "14px",
          fontWeight: "600",
          letterSpacing: "0.02em",
          borderBottom: "1px solid #f0ece6",
        }}
      >
        {evento.categoria || "Evento Comunitario"}
      </div>

      <div style={{ padding: "20px", display: "flex", flexDirection: "column", flex: 1 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "12px",
            marginBottom: "8px",
          }}
        >
          <span
            style={{
              padding: "4px 10px",
              borderRadius: "20px",
              background: "#f7f5f9",
              color: "#68468e",
              fontSize: "11px",
              fontWeight: "700",
              textTransform: "uppercase",
            }}
          >
            {evento.categoria || "General"}
          </span>
          <span
            style={{
              padding: "2px 8px",
              borderRadius: "12px",
              background: cancelado ? "#fde8e8" : "#e6f4ea",
              color: cancelado ? "#9b1c1c" : "#137333",
              fontSize: "11px",
              fontWeight: "600",
            }}
          >
            {cancelado ? "Cancelado" : "Activo"}
          </span>
        </div>

        <h2 style={{ margin: "8px 0 10px", fontSize: "18px", lineHeight: "1.3", color: "#2d2438" }}>
          {evento.nombre}
        </h2>
        
        <p style={{ margin: "0 0 16px", color: "#665e6d", fontSize: "13px", lineHeight: "1.5", flex: 1 }}>
          {evento.descripcion}
        </p>

        <div
          style={{
            display: "grid",
            gap: "8px",
            paddingTop: "14px",
            borderTop: "1px solid #f2ede4",
            color: "#524b59",
            fontSize: "13px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <span style={{ fontWeight: "600", color: "#30283b" }}>📅 Fecha:</span> 
            <span>{fechaLegible(evento.fecha)}</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <span style={{ fontWeight: "600", color: "#30283b" }}>⏰ Horario:</span> 
            <span>{evento.horaInicio || "—"} – {evento.horaFin || "—"}</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <span style={{ fontWeight: "600", color: "#30283b" }}>📍 Ubicación:</span> 
            <span>{evento.ubicacion || "Por confirmar"}</span>
          </div>
          {evento.capacidadLimitada && (
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <span style={{ fontWeight: "600", color: "#30283b" }}>👥 Capacidad:</span> 
              <span>{evento.capacidad} asistentes</span>
            </div>
          )}
        </div>

        {mostrarAcciones && !cancelado && (
          <button
            type="button"
            onClick={onCancelar}
            disabled={cancelando}
            style={{
              marginTop: "16px",
              width: "100%",
              padding: "8px 12px",
              border: "1px solid #fad2cf",
              borderRadius: "8px",
              background: "#fdf2f2",
              color: "#b3261e",
              fontWeight: "600",
              fontSize: "13px",
              cursor: cancelando ? "wait" : "pointer",
              transition: "background 0.2s",
            }}
          >
            {cancelando ? "Cancelando..." : "Cancelar evento"}
          </button>
        )}
      </div>
    </article>
  );
}