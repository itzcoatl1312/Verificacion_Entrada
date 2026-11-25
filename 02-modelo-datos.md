# Modelo de datos

Firestore almacena los perfiles, eventos, boletos y validaciones en colecciones. Los documentos de usuario usan el UID de Firebase Authentication como identificador.

## Colecciones

### `usuarios/{UID}`

| Campo | Tipo | Descripción |
|---|---|---|
| `nombre` | Texto | Nombre visible del usuario. |
| `correo` | Texto | Correo de Firebase Authentication. |
| `rol` | Texto | `administrador`, `validador` o `visitante`. |
| `estado` | Booleano | Debe ser `true` para iniciar sesión en la aplicación. |
| `creadoEn` | Fecha y hora | Momento de creación del perfil. |

El registro desde la aplicación crea solo perfiles de visitante. Las cuentas y los roles de administrador y validador se administran en Firebase Console.

### `eventos/{eventoId}`

| Campo | Tipo | Descripción |
|---|---|---|
| `nombre`, `descripcion`, `categoria`, `imagen` | Texto | Información del evento. |
| `fecha`, `fechaFin` | Texto `YYYY-MM-DD` | Fechas de inicio y finalización. |
| `horaInicio`, `horaFin` | Texto `HH:mm` | Horarios del evento. |
| `ubicacion` | Texto | Lugar del evento. |
| `capacidadLimitada` | Booleano | Indica si se limita la emisión de boletos. |
| `capacidad` | Número o `null` | Límite de boletos si hay capacidad limitada. |
| `boletosEmitidos` | Número | Contador actualizado en la misma transacción de reserva. |
| `estado` | Texto | `borrador`, `publicado`, `activo`, `finalizado` o `cancelado`. |
| `creadoPor` | UID | Administrador que creó el evento. |
| `creadoEn` | Fecha y hora | Momento de creación. |

Los eventos existentes deben inicializar `boletosEmitidos` con el número de boletos ya emitidos; los eventos nuevos comienzan en cero.

### `boletos/{boletoId}`

| Campo | Tipo | Descripción |
|---|---|---|
| `eventoId`, `eventoNombre` | Texto | Evento asociado al boleto. |
| `usuarioId` | UID | Visitante propietario del boleto. |
| `token` | Texto | Token aleatorio contenido en el código QR. |
| `estado` | Texto | `vigente`, `utilizado` o `cancelado`. |
| `tipoUso` | Texto | Uso único. |
| `creadoEn`, `utilizadoEn` | Fecha y hora | Tiempos de emisión y validación. |

La Callable Function `reservarBoleto` crea un solo boleto por visitante y evento, comprueba el estado y la capacidad del evento, y actualiza `boletosEmitidos` atómicamente.

### `validaciones/{validacionId}`

| Campo | Tipo | Descripción |
|---|---|---|
| `idBoleto` | Texto o `null` | Boleto leído, si el token existe. |
| `eventoId`, `eventoEsperadoId` | Texto | Evento del boleto y evento seleccionado por el validador. |
| `eventoNombre`, `usuarioId` | Texto, opcionales | Datos del boleto cuando el token fue reconocido. |
| `validadorId` | UID | UID del validador autenticado que hizo el intento. |
| `fechaHora` | Fecha y hora | Momento del intento. |
| `resultado` | Texto | `autorizado` o `rechazado`. |
| `motivo` | Texto o `null` | Motivo del rechazo, si corresponde. |

## Relaciones

- Un visitante puede tener boletos para distintos eventos, pero solo uno por evento.
- Cada boleto pertenece a un evento y a un visitante.
- Un boleto puede tener varios intentos de validación.
- Un validador puede registrar muchos intentos.
- El QR contiene únicamente el token aleatorio; no incluye datos personales.

```mermaid
erDiagram
    USUARIO ||--o{ BOLETO : reserva
    EVENTO ||--o{ BOLETO : emite
    BOLETO ||--o{ VALIDACION : registra
    USUARIO ||--o{ VALIDACION : valida

    USUARIO {
        string uid PK
        string nombre
        string correo
        string rol
        boolean estado
    }

    EVENTO {
        string eventoId PK
        string nombre
        string estado
        int capacidad
        int boletosEmitidos
    }

    BOLETO {
        string boletoId PK
        string eventoId FK
        string usuarioId FK
        string token
        string estado
    }

    VALIDACION {
        string validacionId PK
        string idBoleto FK
        string validadorId FK
        datetime fechaHora
        string resultado
        string motivo
    }
```
