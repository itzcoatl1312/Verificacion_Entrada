# Arquitectura del sistema

## 1. Arquitectura general

Se propone una arquitectura web cliente-servidor dividida en tres capas:

1. **Frontend:** interfaz con la que interactúan el administrador, el personal validador y el visitante.
2. **Servicios de Firebase:** autentican usuarios, aplican reglas de acceso y procesan eventos y validaciones.
3. **Firestore:** almacena perfiles, eventos, boletos y registros de acceso.
4. **Cloud Functions:** procesa las reservas de boletos y actualiza la capacidad dentro de una transacción.

## 2. Componentes

| Componente | Función |
|---|---|
| Interfaz web | Presenta formularios, paneles, listados y resultados. |
| Módulo de autenticación | Identifica al usuario y consulta su perfil activo en Firestore. |
| Perfiles y roles | Las cuentas se crean en Authentication; los roles se configuran en `usuarios/{UID}` desde Firebase Console. |
| Módulo de boletos | La Callable Function reserva un boleto por visitante y evento y actualiza su contador de capacidad. |
| Generador QR | Crea un QR a partir de un token asociado al boleto. |
| Validador QR | Recibe el token y verifica su estado y vigencia. |
| Módulo de historial | Registra y consulta los intentos de acceso. |
| Base de datos | Mantiene la información persistente del sistema. |

## 3. Diagrama de arquitectura

```mermaid
flowchart TD
    A[Administrador] --> F[Frontend web]
    S[Validador] --> F
    V[Visitante] --> F
    F --> API[Backend / API]
    API --> AUTH[Autenticación y permisos]
    API --> U[Perfiles y roles en Firebase]
    API --> AU[Gestión de autorizaciones]
    API --> QR[Generación y validación QR]
    API --> H[Historial de accesos]
    AUTH --> DB[(Base de datos)]
    U --> DB
    AU --> DB
    QR --> DB
    H --> DB
```

## 4. Flujo de generación de un código QR

1. El administrador inicia sesión y publica un evento.
2. El visitante inicia sesión y reserva un boleto para ese evento.
3. La Callable Function verifica el rol, el estado, la capacidad y que el visitante no tenga otra reserva.
4. En una transacción, genera el token, crea el boleto y actualiza `boletosEmitidos`.
5. El generador crea la imagen QR a partir del token.

## 5. Flujo de validación

1. El validador inicia sesión, selecciona el evento activo y abre el módulo de escaneo.
2. Escanea el código QR presentado.
3. El frontend envía el token al backend.
4. El servicio busca el boleto por token y lee su estado dentro de una transacción.
5. Comprueba que el código exista, esté activo y no haya vencido.
6. Comprueba si la autorización ya fue utilizada, cuando sea de un solo uso.
7. Devuelve el resultado al frontend.
8. Registra el intento de validación en el historial.

## 6. Respuestas de validación

| Situación | Resultado mostrado |
|---|---|
| Código vigente y autorizado | Acceso autorizado. |
| Código inexistente o ilegible | Código no reconocido. |
| Autorización vencida | Acceso rechazado: autorización vencida. |
| Código revocado o autorización cancelada | Acceso rechazado: autorización cancelada. |
| Código de un solo uso ya utilizado | Acceso rechazado: código utilizado. |

## 7. Consideraciones técnicas

- La comunicación entre frontend y backend debe realizarse mediante solicitudes HTTP seguras en el entorno de producción.
- Las contraseñas deben almacenarse utilizando mecanismos seguros de hash.
- El backend debe verificar los permisos de cada operación; no basta con ocultar botones en el frontend.
- Las reglas de Firestore están definidas en `firestore.rules`; las reservas se crean desde Cloud Functions y no mediante escrituras directas del cliente.
- La validación y el registro de un acceso de un solo uso deben ejecutarse como una operación atómica para evitar que dos escaneos simultáneos acepten el mismo código.
- La tecnología específica de frontend, backend y base de datos se definirá de acuerdo con las herramientas disponibles para el equipo.
