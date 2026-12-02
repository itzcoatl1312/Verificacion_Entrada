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

<<<<<<< Updated upstream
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
=======
## 2. Relaciones

- Un **Usuario** puede realizar **Reservaciones** para diferentes eventos.
- Un **Evento** puede tener muchas **Reservaciones**.                             
- Una **Reservacion** relaciona a un **Usuario** con un **Evento** y con el **Boleto** generado.
- Una **Autorización** pertenece a un solo **Usuario**.
- Una **Autorización** tiene asociado un **Código QR**.
- Un **Código QR** puede aparecer en varios **Registros de acceso** si se permiten múltiples usos o intentos.
- Un integrante del **Personal de seguridad** puede generar muchos **Registros de acceso**.

- Cada boleto pertenece a un usuario y está asociado a un evento.
- Un boleto puede aparecer en diferentes intentos de validación.
- Un Validador puede generar múltiples registros de validación.
- Cada registro de validación conserva el resultado del intento realizado.


## 3. Diagrama entidad-relación

```mermaid
erDiagram
    USUARIOS ||--o{ RESERVAS : realiza
    EVENTOS ||--o{ RESERVAS : recibe
    RESERVAS ||--|| BOLETOS : genera
    USUARIOS ||--o{ BOLETOS : posee
    EVENTOS ||--o{ BOLETOS : contiene
    BOLETOS ||--o{ VALIDACIONES : registra
    USUARIOS ||--o{ VALIDACIONES : realiza

    USUARIOS {
        string id
>>>>>>> Stashed changes
        string nombre
        string correo
        string rol
        boolean estado
        timestamp creadoEn
    }

<<<<<<< Updated upstream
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
=======
    EVENTOS {
        string id
        string nombre
        string descripcion
        string categoria
        string fecha
        string horaInicio
        string horaFin
        string ubicacion
        boolean capacidadLimitada
        number capacidad
        number boletosEmitidos
        string estado
    }

    RESERVAS {
        string id
        string eventoId
        string usuarioId
        string boletoId
        timestamp creadoEn
    }

    BOLETOS {
        string id
        string eventoId
        string eventoNombre
        string usuarioId
>>>>>>> Stashed changes
        string token
        string estado
        string tipoUso
        timestamp creadoEn
        timestamp utilizadoEn
    }

<<<<<<< Updated upstream
    VALIDACION {
        string validacionId PK
        string idBoleto FK
        string validadorId FK
        datetime fechaHora
=======
    VALIDACIONES {
        string id
        string idBoleto
        string eventoId
        string eventoNombre
        string usuarioId
        string validadorId
        timestamp fechaHora
>>>>>>> Stashed changes
        string resultado
        string motivo
    }
```
<<<<<<< Updated upstream
=======

## 4. Consideraciones de integridad y seguridad

- Cada documento cuenta con un identificador único generado por Firestore o definido por el sistema.
- Los usuarios deben autenticarse antes de realizar operaciones que requieran una cuenta.
- Los roles permiten establecer restricciones de acceso a las colecciones y sus documentos.
- El token del boleto debe ser único y no debe contener información personal directamente.
- Una reservación se identifica mediante el evento y el usuario para evitar que una misma cuenta reserve nuevamente para el mismo evento.
- La capacidad del evento se comprueba antes de generar un nuevo boleto cuando existe un límite establecido.
- La validación verifica que el boleto corresponda al evento seleccionado y que no haya sido utilizado o cancelado.
- Cuando un boleto es autorizado, su estado cambia a utilizado para impedir su reutilización.
- Los intentos de validación se almacenan para conservar la trazabilidad de los resultados.
>>>>>>> Stashed changes
