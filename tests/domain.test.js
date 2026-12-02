import assert from "node:assert/strict";
import { test } from "node:test";
import {
  CategoriaEvento,
  puedeTransicionarEvento,
  validarEvento,
} from "../src/logic/evento.js";
import { validarArchivoImagen } from "../src/logic/imagen.js";
import { evaluarValidacion } from "../src/logic/validacion.js";

function fechaRelativa(dias) {
  const fecha = new Date();
  fecha.setDate(fecha.getDate() + dias);
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");
  return `${anio}-${mes}-${dia}`;
}

test("event transitions only allow the configured lifecycle", () => {
  assert.equal(puedeTransicionarEvento("borrador", "publicado"), true);
  assert.equal(puedeTransicionarEvento("borrador", "activo"), false);
  assert.equal(puedeTransicionarEvento("publicado", "activo"), true);
  assert.equal(puedeTransicionarEvento("finalizado", "activo"), false);
});

test("event validation accepts a finish time on the following date", () => {
  const evento = {
    nombre: "Concierto",
    descripcion: "Evento nocturno",
    categoria: CategoriaEvento[0],
    imagen: "",
    fecha: fechaRelativa(1),
    fechaFin: fechaRelativa(2),
    horaInicio: "23:00",
    horaFin: "01:00",
    ubicacion: "Auditorio",
    capacidadLimitada: false,
    capacidad: "",
  };

  assert.deepEqual(validarEvento(evento), { valido: true, errores: [] });
});

test("image validation accepts supported files up to 10 MB", () => {
  assert.doesNotThrow(() => validarArchivoImagen({ type: "image/jpeg", size: 10 * 1024 * 1024 }));
  assert.throws(
    () => validarArchivoImagen({ type: "application/pdf", size: 1024 }),
    /JPG, PNG o WebP/,
  );
  assert.throws(
    () => validarArchivoImagen({ type: "image/png", size: 10 * 1024 * 1024 + 1 }),
    /10 MB/,
  );
});

test("validation preserves the first rejection reason and checks selected event", () => {
  const evento = { estado: "finalizado" };
  const usado = { estado: "utilizado", eventoId: "evento-1" };
  assert.equal(
    evaluarValidacion({ boleto: usado, evento, eventoIdEsperado: "evento-1" }),
    "Código utilizado",
  );
  assert.equal(
    evaluarValidacion({
      boleto: { estado: "vigente", eventoId: "evento-2" },
      evento: { estado: "activo" },
      eventoIdEsperado: "evento-1",
    }),
    "El boleto pertenece a otro evento",
  );
});
