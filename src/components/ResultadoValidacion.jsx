export default function ResultadoValidacion({ resultado, onSiguiente }) {
  if (!resultado) return null;

  return (
    <div
      role="status"
      className={resultado.autorizado ? "catalogo-demo" : "catalogo-error"}
    >
      <div>
        <strong>
          {resultado.autorizado ? "Acceso autorizado" : "Acceso rechazado"}
        </strong>
        {!resultado.autorizado && resultado.motivo && (
          <span> — {resultado.motivo}</span>
        )}
      </div>

      {resultado.boleto?.eventoNombre && (
        <p>Evento: {resultado.boleto.eventoNombre}</p>
      )}

      {onSiguiente && (
        <button
          type="button"
          onClick={onSiguiente}
          className="formulario-evento__boton"
        >
          Validar otro código
        </button>
      )}
    </div>
  );
}