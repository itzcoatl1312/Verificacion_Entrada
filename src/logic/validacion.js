import { motivoEstadoBoleto } from "./boleto.js";

export function evaluarValidacion({ boleto, evento, eventoIdEsperado }) {
  if (eventoIdEsperado && boleto.eventoId !== eventoIdEsperado) {
    return "El boleto pertenece a otro evento";
  }

  const motivoBoleto = motivoEstadoBoleto(boleto.estado);
  if (motivoBoleto) return motivoBoleto;
  if (!evento) return "Evento no encontrado";
  if (evento.estado === "cancelado") return "Evento cancelado";
  if (evento.estado === "finalizado") return "Evento finalizado";
  if (evento.estado !== "activo") return "El evento no está activo";
  return null;
}
