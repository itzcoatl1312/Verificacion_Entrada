const tiposImagenPermitidos = new Set(["image/jpeg", "image/png", "image/webp"]);
const tamanioMaximoOriginal = 10 * 1024 * 1024;
const tamanioMaximoDataUrl = 700_000;
const calidadesWebp = [0.82, 0.7, 0.58, 0.46, 0.36];

export function validarArchivoImagen(archivo) {
  if (!tiposImagenPermitidos.has(archivo.type)) {
    throw new Error("La imagen debe ser JPG, PNG o WebP.");
  }
  if (archivo.size > tamanioMaximoOriginal) {
    throw new Error("La imagen original no puede superar los 10 MB.");
  }
}

function cargarImagen(archivo) {
  const urlTemporal = URL.createObjectURL(archivo);
  return new Promise((resolve, reject) => {
    const imagen = new Image();
    imagen.onload = () => {
      URL.revokeObjectURL(urlTemporal);
      resolve(imagen);
    };
    imagen.onerror = () => {
      URL.revokeObjectURL(urlTemporal);
      reject(new Error("No se pudo leer el archivo de imagen."));
    };
    imagen.src = urlTemporal;
  });
}

function convertirBlobADataUrl(blob) {
  return new Promise((resolve, reject) => {
    const lector = new FileReader();
    lector.onload = () => {
      if (typeof lector.result === "string") {
        resolve(lector.result);
      } else {
        reject(new Error("No se pudo preparar la imagen para guardarla."));
      }
    };
    lector.onerror = () => {
      reject(lector.error || new Error("No se pudo leer la imagen."));
    };
    lector.readAsDataURL(blob);
  });
}

export async function convertirImagenADataUrl(archivo) {
  validarArchivoImagen(archivo);
  const imagen = await cargarImagen(archivo);
  const escalaInicial = Math.min(1, 1280 / Math.max(imagen.width, imagen.height));
  let ancho = Math.max(1, Math.round(imagen.width * escalaInicial));
  let alto = Math.max(1, Math.round(imagen.height * escalaInicial));
  const canvas = document.createElement("canvas");
  const contexto = canvas.getContext("2d");
  if (!contexto) throw new Error("No se pudo procesar la imagen en este navegador.");

  for (const calidad of calidadesWebp) {
    canvas.width = ancho;
    canvas.height = alto;
    contexto.drawImage(imagen, 0, 0, ancho, alto);
    const blob = await new Promise((resolve) => {
      canvas.toBlob(resolve, "image/webp", calidad);
    });
    if (!blob) throw new Error("No se pudo comprimir la imagen.");

    const dataUrl = await convertirBlobADataUrl(blob);
    if (dataUrl.length <= tamanioMaximoDataUrl) return dataUrl;

    ancho = Math.max(1, Math.round(ancho * 0.8));
    alto = Math.max(1, Math.round(alto * 0.8));
  }

  throw new Error("La imagen sigue siendo demasiado pesada. Elige otra imagen.");
}
