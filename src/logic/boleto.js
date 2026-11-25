export const estadosBoleto = {
  VIGENTE: "vigente",
  UTILIZADO: "utilizado",
  CANCELADO: "cancelado",
};

export function motivoEstadoBoleto(estado) {
  if (estado === estadosBoleto.UTILIZADO) return "Código utilizado";
  if (estado === estadosBoleto.CANCELADO) return "Boleto cancelado";
  if (estado !== estadosBoleto.VIGENTE) return "El boleto no está vigente";
  return null;
}