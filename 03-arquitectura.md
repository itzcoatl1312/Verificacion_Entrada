# Arquitectura del sistema

## 1. Arquitectura general

Se propone una arquitectura web cliente-servidor dividida en tres capas:

1. **Frontend:** interfaz con la que interactúan el administrador, el personal de seguridad y el visitante.
2. **Backend / API:** procesa las solicitudes, aplica las reglas de negocio, gestiona usuarios y autorizaciones, y valida los códigos QR.
3. **Base de datos:** almacena usuarios, autorizaciones, códigos QR y registros de acceso.

## 2. Componentes

| Componente | Función |
|---|---|
| Interfaz web | Presenta formularios, paneles, listados y resultados. |
| Módulo de autenticación | Identifica al usuario y controla sus permisos. |
| Módulo de usuarios | Administra los datos de las personas registradas. |
| Módulo de autorizaciones | Crea, consulta y cancela permisos de acceso. |
| Generador QR | Crea un QR a partir de un token asociado a la autorización. |
| Validador QR | Recibe el token y verifica su estado y vigencia. |
| Módulo de historial | Registra y consulta los intentos de acceso. |
| Base de datos | Mantiene la información persistente del sistema. |

## 3. Diagrama de arquitectura

```mermaid
flowchart TD
    A[Administrador] --> F[Frontend web]
    S[Personal de seguridad] --> F
    V[Visitante] --> F
    F --> API[Backend / API]
    API --> AUTH[Autenticación y permisos]
    API --> U[Gestión de usuarios]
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

1. El administrador inicia sesión.
2. Registra o selecciona al usuario.
3. Crea una autorización y define su vigencia y tipo de uso.
4. El backend genera un token único.
5. El sistema relaciona el token con la autorización.
6. El generador crea la imagen QR para que pueda compartirse o presentarse.

## 5. Flujo de validación

1. El personal de seguridad inicia sesión y abre el módulo de escaneo.
2. Escanea el código QR presentado.
3. El frontend envía el token al backend.
4. El backend busca la autorización relacionada.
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
- La validación y el registro de un acceso de un solo uso deben ejecutarse como una operación atómica para evitar que dos escaneos simultáneos acepten el mismo código.
- La tecnología específica de frontend, backend y base de datos se definirá de acuerdo con las herramientas disponibles para el equipo.
