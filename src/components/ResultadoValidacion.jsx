export default function ResultadoValidacion({ resultado, onSiguiente }) {
  if (!resultado) return null;

  const autorizado = Boolean(resultado.autorizado);

  const estilosContenedor = {
    marginTop: "1rem",
    padding: "1rem 1.15rem",
    borderRadius: "0.75rem",
    border: autorizado ? "2px solid #16a34a" : "2px solid #dc2626",
    backgroundColor: autorizado ? "#dcfce7" : "#fee2e2",
    color: autorizado ? "#14532d" : "#7f1d1d",
    display: "flex",
    flexDirection: "column",
    gap: "0.5rem",
  };

  const estilosBadge = {
    alignSelf: "flex-start",
    padding: "0.2rem 0.6rem",
    borderRadius: "999px",
    fontSize: "0.75rem",
    fontWeight: 700,
    letterSpacing: "0.04em",
    textTransform: "uppercase",
    backgroundColor: autorizado ? "#16a34a" : "#dc2626",
    color: "#ffffff",
  };

  return (
    <div role="status" aria-live="polite" style={estilosContenedor}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "0.75rem",
          flexWrap: "wrap",
        }}
      >
        <span style={estilosBadge}>
          {autorizado ? "Autorizado" : "Rechazado"}
        </span>
        {resultado.boleto?.eventoNombre && (
          <span style={{ fontSize: "0.875rem", fontWeight: 600 }}>
            {resultado.boleto.eventoNombre}
          </span>
        )}
      </div>

      <strong style={{ fontSize: "1.25rem", lineHeight: 1.2 }}>
        {autorizado ? "Puede pasar" : "No puede pasar"}
      </strong>

      {!autorizado && resultado.motivo && (
        <span style={{ fontSize: "0.95rem", fontWeight: 500 }}>
          Motivo: {resultado.motivo}
        </span>
      )}

      {onSiguiente && (
        <button
          type="button"
          onClick={onSiguiente}
          style={{
            marginTop: "0.25rem",
            padding: "0.65rem 1rem",
            borderRadius: "0.5rem",
            border: "none",
            fontWeight: 600,
            cursor: "pointer",
            backgroundColor: autorizado ? "#15803d" : "#b91c1c",
            color: "#ffffff",
            alignSelf: "flex-start",
          }}
        >
          Escanear siguiente
        </button>
      )}
    </div>
  );
}