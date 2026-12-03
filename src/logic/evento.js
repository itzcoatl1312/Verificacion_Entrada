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

  try {
    const url = new URL(imagen.trim());

    if (!["http:", "https:"].includes(url.protocol)) {
      return "La imagen debe tener una URL HTTP o HTTPS válida";
    }

    return null;
  } catch {
    return "La URL de la imagen no es válida";
  }
}

function validarFecha(fecha) {
  if (!fecha) return "Seleccione una fecha para el evento";
  return fecha >= obtenerFechaActual() ? null: "La fecha del evento no puede ser anterior a hoy";
}

function validarHorario(horaInicio, horaFin) {
  if (!horaInicio || !horaFin) {
    return "Indique la hora de inicio y la hora de finalización";
  }
  return horaFin > horaInicio? null: "La hora de finalización debe ser posterior a la de inicio";
}

function validarUbicacion(ubicacion) {
  return ubicacion?.trim()? null: "La ubicación del evento no puede estar vacía";
}

function validarCapacidad(capacidadLimitada, capacidad) {
  if (!capacidadLimitada) return null;
  const n = Number(capacidad);
  return Number.isInteger(n) && n > 0? null: "La capacidad debe ser un número entero mayor a 0";
}

function agregarCapacidad(){
}
// Devuelve { valido, errores }.
export function validarEvento(evento) {
  const errores = [
    validarNombre(evento.nombre),
    validarDescripcion(evento.descripcion),
    validarCategoria(evento.categoria),
    validarImagen(evento.imagen),
    validarFecha(evento.fecha),
    validarHorario(evento.horaInicio, evento.horaFin),
    validarUbicacion(evento.ubicacion),
    validarCapacidad(evento.capacidadLimitada, evento.capacidad),
  ].filter((error) => error !== null);

  return { valido: errores.length === 0, errores };
}
