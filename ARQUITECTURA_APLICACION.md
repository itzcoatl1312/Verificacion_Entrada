# Arquitectura y estructura de la aplicación

## 1. Propósito

Esta aplicación es una PWA para gestionar eventos y controlar el acceso mediante códigos QR. Permite:

- registrar cuentas de visitante;
- iniciar sesión y resolver el rol desde Firestore;
- crear, publicar, editar, activar, cancelar y finalizar eventos;
- reservar boletos con capacidad limitada;
- mostrar un código QR asociado a cada boleto;
- escanear o introducir manualmente códigos QR;
- marcar un boleto como utilizado;
- conservar el historial de intentos de validación.

Los roles actuales son `visitante`, `validador` y `administrador`.

## 2. Arquitectura general

La aplicación sigue una arquitectura cliente-servidor sin backend propio de aplicación:

```mermaid
flowchart LR
    U[Usuario navegador] --> R[React/Vite]
    R --> A[Firebase Authentication]
    R --> AP[AuthProvider y perfiles]
    AP --> DB[(Cloud Firestore)]
    R --> S[Servicios de datos]
    S --> DB
    R --> QR[Generación y lectura QR]
    QR --> V[Validación transaccional]
    V --> DB
    R --> PWA[Manifest y service worker PWA]
```

La separación práctica del código es:

1. `main.jsx` monta React y el proveedor de autenticación.
2. `App.jsx` controla la sesión, los roles y la navegación por estado local.
3. `pages/` representan las vistas principales.
4. `components/` contiene elementos reutilizables.
5. `hooks/` comparte autenticación y operaciones reactivas.
6. `services/` encapsula llamadas a Firebase.
7. `data/` contiene una capa de autenticación anterior o alternativa.
8. `logic/` contiene reglas locales puras.
9. `firebase.js` inicializa Firebase usando variables de entorno.
10. `firestore.rules` aplica permisos y restricciones del lado del servidor.

No existe enrutamiento de URL: `src/App.jsx` cambia una variable `vista` y selecciona la página correspondiente.

## 3. Flujo de arranque

1. `index.html` carga `/src/main.jsx`.
2. `main.jsx` crea la raíz React.
3. `AuthProvider` observa la sesión de Firebase.
4. Si existe un usuario, `AuthProvider` observa `usuarios/{uid}` en Firestore.
5. El perfil determina el `role`.
6. `Login` decide si mostrar el formulario de acceso, un problema de perfil o la aplicación.
7. `App` filtra las opciones de navegación según el rol.
8. React renderiza la vista seleccionada.

```mermaid
sequenceDiagram
    participant B as Navegador
    participant M as main.jsx
    participant AP as AuthProvider
    participant FA as Firebase Auth
    participant FS as Firestore
    participant L as Login
    participant APP as App

    B->>M: Carga index.html
    M->>AP: Monta AuthProvider
    AP->>FA: onAuthStateChanged
    FA-->>AP: Usuario o null
    alt Usuario autenticado
        AP->>FS: Escucha usuarios/{uid}
        FS-->>AP: Perfil, rol y estado
        AP-->>L: user/profile/loading
        L->>APP: Renderiza si el perfil es válido
    else Usuario no autenticado
        L-->>B: Muestra inicio de sesión
    end
```

## 4. Carpetas y responsabilidades

### Raíz del proyecto

| Archivo o carpeta | Para qué existe | Cómo funciona |
|---|---|---|
| `src/` | Contiene el código React activo usado por Vite. | `main.jsx` es el punto de entrada ejecutado por `index.html`. |
| `public/` | Archivos públicos que no pasan por módulos JavaScript. | Vite los copia o los sirve desde la raíz, por ejemplo `/logo-qr.svg`. |
| `functions/` | Reservada para Firebase Functions. | Actualmente solo se encuentra `node_modules/`; no hay en el repositorio visible una función fuente desplegable ni `package.json` propio. |
| `package.json` | Dependencias y comandos del frontend. | Define scripts `dev`, `build`, `lint` y `preview`. |
| `vite.config.js` | Configuración de Vite y PWA. | Integra React, Tailwind y el plugin PWA. |
| `firebase.json` | Configuración Firebase CLI. | Indica que las reglas de Firestore están en `firestore.rules`. |
| `firestore.rules` | Autorización de Firestore. | Valida autenticación, estado y rol antes de permitir operaciones sobre las colecciones. |
| `eslint.config.js` | Reglas de calidad y lint. | Usa las reglas recomendadas de JavaScript, React Hooks y React Refresh. |
| `index.html` | Documento HTML inicial. | Contiene `#root`, metadatos PWA y carga `src/main.jsx`. |
| `.env` | Configuración privada local de Firebase. | Debe definir las variables `VITE_FIREBASE_*`; no debe versionarse. |
| `ARQUITECTURA_APLICACION.md` | Documento actual de arquitectura. | Explica estructura, flujos y responsabilidades. |

### Archivos de documentación

| Archivo | Contenido |
|---|---|
| `README.md` | Inicio rápido, configuración Firebase, PWA y despliegue. |
| `00-proyecto.md` | Contexto general del proyecto. |
| `01-requerimientos.md` | Requisitos, roles e historias de usuario. |
| `02-modelo-datos.md` | Colecciones, campos y relaciones propuestas. |
| `03-arquitectura.md` | Diseño conceptual previo del sistema. |
| `04-prototipo.md` | Descripción del prototipo. |
| `05-pantallas.md` | Referencia de pantallas. |
| `CONFIGURAR_FIREBASE_AUTH.md` | Procedimiento de autenticación y perfiles. |

### `src/`

| Archivo | Responsabilidad |
|---|---|
| `main.jsx` | Punto de entrada React. Envuelve la aplicación con `AuthProvider`. |
| `App.jsx` | Decide vistas disponibles por rol, navega sin URL y contiene cierre de sesión. |
| `firebase.js` | Inicializa Firebase Authentication y Firestore con variables `import.meta.env`. |
| `index.css` | Importa Tailwind y define estilos globales, animaciones y soporte de movimiento reducido. |
| `App.css` | Hoja de estilos anterior/de respaldo para componentes con clases CSS tradicionales. |
| `Catalogo.css` | Hoja de estilos anterior/de respaldo para catálogo y administración. |
| `CrearEvento.css` | Estilos anteriores para la creación y edición de eventos. |

Estas hojas antiguas no son usadas por las vistas principales de `src/pages/`, que hoy usan principalmente clases de Tailwind.

### `src/assets/`

Contiene recursos importados por el código o conservados como assets de ejemplo:

- `fondo.jpeg`: imagen de fondo disponible.
- `hero.png`: recurso visual disponible.
- `react.svg` y `vite.svg`: assets predeterminados del proyecto base de Vite.

No se usa actualmente Firebase Storage. Las imágenes de eventos se almacenan como una URL o como una cadena de datos según la implementación integrada.

### `src/components/`

Componentes de presentación reutilizables.

| Componente | Responsabilidad |
|---|---|
| `BarraNavegacion.jsx` | Renderiza las pestañas disponibles y marca la vista activa. |
| `BannerInstalarPWA.jsx` | Detecta móviles, modo standalone y ofrece instalación como PWA. |
| `EventCard.jsx` | Presenta la información de un evento y permite cancelarlo al administrador. |
| `FormularioEvento.jsx` | Crea o edita eventos, valida campos y ofrece publicar o guardar borrador. |
| `LogoQR.jsx` | Renderiza el logo Qubi como SVG animado. |
| `Aviso.jsx` | Muestra una notificación temporal accesible. |
| `ResultadoValidacion.jsx` | Presenta autorizado/rechazado, motivo y opción de escanear otro QR. |
| `PruebaSesion.jsx` | Componente auxiliar que muestra datos de usuario y perfil; no participa actualmente en `App.jsx`. |

### `src/pages/`

Cada archivo representa una vista completa seleccionada desde `App.jsx`.

| Página | Responsabilidad |
|---|---|
| `Login.jsx` | Inicio de sesión, registro de visitante, restauración de perfil y bloqueo por cuenta inválida. |
| `Catalogo.jsx` | Lista eventos activos/cancelados/publicados y permite al administrador cancelar uno. También muestra datos de demostración si no hay resultados. |
| `CrearEvento.jsx` | Contenedor de administración que muestra `FormularioEvento` en modo creación. |
| `Borradores.jsx` | Lista borradores y reutiliza `FormularioEvento` para editar/publicar. |
| `Visitante.jsx` | Consulta eventos disponibles y crea un boleto. |
| `MisBoletos.jsx` | Escucha boletos del usuario y eventos relacionados; genera los QR y separa pases vigentes/anteriores. |
| `Validador.jsx` | Selecciona evento, inicia la cámara con `html5-qrcode`, acepta entrada manual y llama a la validación. |
| `Administrador.jsx` | Panel legacy con usuarios, eventos e historial. No está incluido por defecto en la navegación actual. |

### `src/hooks/`

| Archivo | Responsabilidad |
|---|---|
| `AuthProvider.jsx` | Observa sesión y perfil, valida estado/rol y publica el contexto. |
| `authContext.js` | Contiene el contexto React creado para autenticación. |
| `useAuth.js` | Hook que obtiene el contexto y exige que se use dentro de `AuthProvider`. |
| `useEventos.js` | Hook de carga única para eventos con estado de carga, error y recarga manual. |

### `src/services/`

Esta carpeta actúa como capa de acceso a datos. Las páginas no deberían escribir directamente a Firestore; deben llamar aquí para mantener la separación.

| Servicio | Operaciones principales |
|---|---|
| `eventos.js` | Crear, actualizar, listar, escuchar, cancelar, activar y finalizar eventos. |
| `boletos.js` | Consultar boletos, escucharlos en tiempo real y crear reservas dentro de una transacción. |
| `validaciones.js` | Buscar un token, validar estado/evento, marcar el boleto como utilizado y registrar el intento. |
| `auth.js` | Registro de visitante, restauración de perfil, inicio/cierre de sesión y traducción de errores. |
| `usuarios.js` | Registro de perfiles alternativo, carga de usuarios y cambio de estado. |

### `src/data/`

| Archivo | Responsabilidad |
|---|---|
| `auth.js` | Implementación alternativa o anterior para las operaciones básicas de Firebase Authentication. |

El código activo de autenticación usa principalmente `src/services/auth.js`; ambos módulos pueden mantener comportamientos duplicados.

### `src/logic/`

| Archivo | Responsabilidad |
|---|---|
| `evento.js` | Define categorías válidas y valida nombre, descripción, categoría, URL de imagen, fecha, horario, ubicación y capacidad. |

Estas funciones son puras y pueden probarse sin Firebase.

### `public/`

Archivos disponibles directamente desde la URL pública:

| Archivo | Uso |
|---|---|
| `favicon.svg` | Recurso gráfico del sitio. |
| `logo-qr.svg` | Favicon configurado en `index.html`. |
| `icono-escaner.svg` | Icono gráfico del escáner. |
| `icons.svg` | Colección de iconos públicos. |
| `pwa-192x192.png` | Icono PWA de 192 px. |
| `pwa-512x512.png` | Icono PWA de 512 px. |

`vite-plugin-pwa` usa estos archivos para generar el manifest PWA y registrar actualizaciones automáticamente.

## 5. Flujo de autenticación y permisos

### Registro

1. `Login` solicita correo, contraseña y nombre.
2. `registrarVisitante` crea el usuario en Firebase Authentication.
3. Crea `usuarios/{uid}` con rol `visitante` y estado activo.
4. `AuthProvider` observa el nuevo documento y libera la interfaz.

### Inicio de sesión

1. Firebase Authentication autentica correo y contraseña.
2. `AuthProvider` obtiene `usuarios/{uid}`.
3. El perfil debe existir, tener `estado === true` y un rol reconocido.
4. Si falta el perfil, `Login` permite restaurarlo como visitante.
5. Si está desactivado o tiene un rol inválido, bloquea el acceso.

### Navegación por rol

| Rol | Vistas disponibles |
|---|---|
| Visitante | Catálogo, Reservar, Mis boletos |
| Validador | Validador |
| Administrador | Catálogo, Crear evento, Borradores, Reservar, Mis boletos, Validador |

`App.jsx` es la segunda barrera visual de la interfaz. La autorización real debe provenir de `firestore.rules`.

## 6. Flujo de reserva de boleto

```mermaid
sequenceDiagram
    participant V as Visitante
    participant UI as Visitante.jsx
    participant BS as boletos.js
    participant FS as Firestore

    V->>UI: Pulsa Reservar
    UI->>BS: crearBoleto(evento, usuarioId)
    BS->>FS: runTransaction
    FS-->>BS: Estado y capacidad del evento
    BS->>BS: Comprueba disponibilidad y límite
    BS->>FS: Crea boleto y reserva
    BS->>FS: Incrementa boletosEmitidos
    FS-->>UI: Boleto generado
    UI-->>V: Mensaje de éxito
```

Cada reserva identifica de forma estable al usuario y evento mediante `reservas/{eventoId}_{usuarioId}`. El boleto contiene un UUID aleatorio usado como valor del QR.

Las comprobaciones principales son:

- el usuario debe estar autenticado;
- el evento debe existir;
- el evento debe estar `activo` o `publicado`;
- si tiene capacidad limitada, no debe haberse alcanzado;
- una cuenta no debe reservar dos veces el mismo evento.

## 7. Flujo de validación

```mermaid
sequenceDiagram
    participant VA as Validador
    participant UI as Validador.jsx
    participant VS as validaciones.js
    participant FS as Firestore

    VA->>UI: Selecciona evento
    VA->>UI: Escanea o escribe token
    UI->>VS: validarCodigo(token, evento)
    VS->>FS: Busca boleto por token
    VS->>FS: Ejecuta transacción
    FS-->>VS: Datos actuales del boleto y evento
    VS->>VS: Comprueba existencia, estado y correspondencia
    alt Válido
        VS->>FS: Cambia boleto a utilizado
    end
    VS->>FS: Crea validaciones/{id}
    FS-->>UI: Resultado autorizado/rechazado
    UI-->>VA: Resultado visual y vibración
```

El servicio rechaza el acceso cuando:

- el token no existe;
- el boleto está utilizado;
- el boleto está cancelado;
- el boleto tiene otro estado no reconocido;
- el boleto pertenece a otro evento;
- el evento no existe;
- el evento está cancelado, finalizado o no activo.

Un resultado válido cambia el boleto a `utilizado` y crea un registro autorizado. Cada resultado rechazado también crea un registro.

## 8. Modelo de datos

### `usuarios/{uid}`

- `nombre`
- `correo`
- `rol`
- `estado`
- `creadoEn`

El identificador coincide con el UID de Firebase Authentication.

### `eventos/{eventoId}`

- información del evento;
- `estado`: `borrador`, `publicado`, `activo`, `finalizado` o `cancelado`;
- `capacidadLimitada` y `capacidad`;
- `boletosEmitidos`;
- metadatos de creación y modificación.

### `reservas/{eventoId}_{usuarioId}`

- `eventoId`
- `usuarioId`
- `boletoId`
- `creadoEn`

### `boletos/{boletoId}`

- `eventoId`
- `eventoNombre`
- `usuarioId`
- `token`
- `estado`
- `tipoUso`
- `creadoEn`
- `utilizadoEn`

### `validaciones/{validacionId}`

- `idBoleto`
- `eventoId`
- `eventoNombre`
- `usuarioId`
- `validadorId`
- `fechaHora`
- `resultado`
- `motivo`

## 9. Seguridad

Las reglas de `firestore.rules` implementan permisos por colección:

- los visitantes solo pueden leer sus propios boletos y reservas;
- los validadores pueden leer boletos/eventos y crear registros de validación;
- los administradores tienen lectura y modificación administrativa;
- la cuenta debe existir como perfil activo con el rol correspondiente;
- una reserva requiere coherencia entre evento, usuario y boleto;
- un validador solo puede cambiar el estado de un boleto vigente a utilizado;
- las colecciones administrativas tienen operaciones restringidas.

La UI oculta opciones por rol, pero las reglas son necesarias para impedir llamadas directas no autorizadas.

## 10. PWA

La aplicación se registra como PWA mediante `VitePWA`:

- actualización automática del service worker;
- iconos de 192 y 512 px;
- modo standalone;
- banner de instalación en móviles;
- instrucciones específicas para iOS;
- pantalla completa sin barra del navegador al añadirse al dispositivo.

La cámara debe ejecutarse idealmente bajo HTTPS o `localhost`, porque los navegadores restringen permisos de cámara fuera de esos contextos.

## 11. Dependencias técnicas

| Dependencia | Uso |
|---|---|
| React 19 | Componentes e interfaz. |
| Vite 8 | Desarrollo y compilación. |
| Firebase 13 | Authentication, Firestore y SDK web. |
| Tailwind CSS 4 | Utilidades visuales. |
| `qrcode.react` | Genera SVG con el token del boleto. |
| `html5-qrcode` | Lee códigos con la cámara o entrada compatible. |
| `vite-plugin-pwa` | Generación y actualización del service worker. |

## 12. Inconsistencias y puntos que deben revisarse

1. `functions/` no contiene actualmente código fuente ni dependencias específicas de Firebase Functions, aunque el README describe una `Callable Function` `reservarBoleto`. Las reservas descritas por el código actual se hacen con transacciones desde el cliente.
2. Existen dos implementaciones de autenticación: `src/services/auth.js` y `src/data/auth.js`.
3. `src/pages/Administrador.jsx` contiene un panel completo, pero no aparece entre las opciones de navegación actuales de `src/App.jsx`.
4. Hay archivos CSS activos antiguos junto a vistas que usan Tailwind.
5. Hay archivos JavaScript/JSX comentados o legacy en la raíz, como `App.jsx`.
6. `Catalogo.jsx` muestra eventos de ejemplo cuando Firestore está vacío o no está configurado.
7. El flujo de reserva descrito en reglas y documentación puede depender de implementación Firebase adicional; `src/services/boletos.js` contiene una reserva directa con transacción.
8. El formulario admite URL de imagen externa, mientras la documentación menciona también compresión/Data URL que no aparece implementada en el archivo actual.
9. Varias páginas repiten carga y manejo de estados. Sería útil extraer más hooks o componentes compartidos.
10. No hay navegación basada en React Router; cada vista se controla con estado dentro de `App.jsx`.

## 13. Comando de ejecución

```powershell
npm install
npm run dev
npm run build
npm run lint
```
