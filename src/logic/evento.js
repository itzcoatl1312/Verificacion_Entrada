export const CategoriaEvento = [
  "Tecnologia",
  "Rock",
  "Ska",
  "Pop",
  "Jazz",
  "Hip Hop",
  "Reggae",
  "otro",
];

export const transicionesEstadoEvento = {
  borrador: ["publicado", "cancelado"],
  publicado: ["activo", "cancelado"],
  activo: ["finalizado", "cancelado"],
  finalizado: [],
  cancelado: [],
};

export function puedeTransicionarEvento(estadoActual, estadoNuevo) {
  return transicionesEstadoEvento[estadoActual]?.includes(estadoNuevo) ?? false;
}

export function obtenerAccionesEvento(estado) {
  const acciones = {
    publicado: "Publicar",
    activo: "Activar",
    finalizado: "Finalizar",
    cancelado: "Cancelar",
  };
  return (transicionesEstadoEvento[estado] || []).map((siguiente) => ({
    estado: siguiente,
    etiqueta: acciones[siguiente] || siguiente,
  }));
}

function obtenerFechaActual() {
  return new Date().toLocaleDateString("en-CA"); // formato YYYY-MM-DD
}

function validarNombre(nombre) {
  return nombre?.trim() ? null : "El nombre del evento no puede estar vacío";
}

function validarDescripcion(descripcion) {
  return descripcion?.trim() ? null : "La descripción del evento no puede estar vacía";
}

function validarCategoria(categoria) {
  return CategoriaEvento.includes(categoria)? null: "La categoría del evento no es válida";
}

function validarImagen(imagen) {
  if (!imagen?.trim()) return null;
  return /^(https?:|blob:|data:)/.test(imagen.trim()) ? null: "La URL de la imagen no es válida";
}

function validarFecha(fecha) {
  if (!fecha) return "Seleccione una fecha para el evento";
  return fecha >= obtenerFechaActual() ? null: "La fecha del evento no puede ser anterior a hoy";
}

function validarHorario(fecha, horaInicio, fechaFin, horaFin) {
  if (!fecha || !fechaFin || !horaInicio || !horaFin) {
    return "Indique las fechas y horas de inicio y finalización";
  }
  const inicio = new Date(`${fecha}T${horaInicio}`);
  const fin = new Date(`${fechaFin}T${horaFin}`);
  return fin > inicio ? null : "La fecha y hora de finalización deben ser posteriores al inicio";
}

function validarFechaFin(fecha, fechaFin) {
  if (!fechaFin) return "Seleccione una fecha de finalización";
  return fechaFin >= fecha ? null : "La fecha de finalización no puede ser anterior a la de inicio";
}

function validarUbicacion(ubicacion) {
  return ubicacion?.trim()? null: "La ubicación del evento no puede estar vacía";
}

function validarCapacidad(capacidadLimitada, capacidad) {
  if (!capacidadLimitada) return null;
  const n = Number(capacidad);
  return Number.isInteger(n) && n > 0? null: "La capacidad debe ser un número entero mayor a 0";
}

// Devuelve { valido, errores }.
export function validarEvento(evento) {
  const errores = [
    validarNombre(evento.nombre),
    validarDescripcion(evento.descripcion),
    validarCategoria(evento.categoria),
    validarImagen(evento.imagen),
    validarFecha(evento.fecha),
    validarFechaFin(evento.fecha, evento.fechaFin),
    validarHorario(evento.fecha, evento.horaInicio, evento.fechaFin, evento.horaFin),
    validarUbicacion(evento.ubicacion),
    validarCapacidad(evento.capacidadLimitada, evento.capacidad),
  ].filter((error) => error !== null);

  return { valido: errores.length === 0, errores };
}
