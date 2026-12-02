# Escaner QR — Verificación de entrada

Prototipo web para gestionar eventos y validar accesos mediante códigos QR únicos. Un administrador publica eventos, los visitantes reservan su boleto y reciben un QR, y el personal validador lo escanea en la entrada para registrar si el acceso es válido.

## Problema que resuelve

El control de acceso en eventos suele ser vulnerable a boletos clonados, reventa no autorizada e ingresos en fechas que no corresponden. Este prototipo asocia cada boleto a un token aleatorio, lo valida contra una base de datos centralizada y deja un historial de cada intento de entrada.

## Roles

| Rol | Qué puede hacer |
|---|---|
| **Administrador** | Crear y publicar eventos, guardar borradores, administrar usuarios y eventos, y consultar el historial de validaciones. También tiene acceso a las vistas de visitante y validador. |
| **Visitante** | Ver el catálogo, reservar un boleto y consultar sus boletos con su código QR. |
| **Validador** | Escanear o capturar el código de un boleto y ver el resultado al instante. |

## Cómo funciona

1. El administrador crea un evento y lo publica en el catálogo.
2. El visitante reserva y el sistema genera un boleto con un token único (estado `vigente`).
3. El visitante presenta su QR en la entrada.
4. El validador lo escanea con la cámara del dispositivo.
5. El sistema comprueba el boleto y el evento:
   - **Autorizado:** el boleto es vigente y el evento está activo. El boleto pasa a `utilizado`.
   - **Rechazado:** el boleto no existe, ya fue utilizado, está cancelado, o el evento está cancelado, finalizado o no publicado.
6. Cada intento, autorizado o rechazado, se guarda en la colección `validaciones`.

## Tecnologías

- [React 19](https://react.dev/) y [Vite](https://vite.dev/)
- [Tailwind CSS 4](https://tailwindcss.com/)
- [Firebase](https://firebase.google.com/) (Authentication y Firestore)
- [`qrcode.react`](https://github.com/zpao/qrcode.react) para generar los QR
- [`html5-qrcode`](https://github.com/mebjas/html5-qrcode) para escanearlos con la cámara
- [`vite-plugin-pwa`](https://vite-pwa-org.netlify.app/) para instalarla como app (PWA)

## Requisitos

- Node.js 20 o superior y npm
- Un proyecto de Firebase con **Authentication** (correo y contraseña) y **Firestore** habilitados

## Instalación

```bash
npm install
```

### Variables de entorno

Crea un archivo `.env` en la raíz del proyecto con los datos de tu app web de Firebase (Configuración del proyecto > Tus apps):

```env
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

El archivo `.env` está en `.gitignore`; no lo subas al repositorio. Si falta alguna variable, la aplicación arranca sin Firebase y el catálogo muestra tarjetas de ejemplo.

### Reglas de Firestore

Las reglas de seguridad están en `firestore.rules`. Para publicarlas:

```bash
npx firebase-tools deploy --only firestore:rules
```

### Crear el primer administrador

El rol no se guarda en Authentication, sino en un documento de Firestore `usuarios/{UID}`. Los pasos completos están en [`CONFIGURAR_FIREBASE_AUTH.md`](CONFIGURAR_FIREBASE_AUTH.md). En resumen:

1. Crea la cuenta en **Authentication > Users** y copia su UID.
2. En Firestore crea el documento `usuarios/{UID}` con los campos `nombre`, `correo`, `rol` (`administrador`, `validador` o `visitante`) y `estado` (`true`).
3. Inicia sesión en la aplicación.

## Scripts

| Comando | Descripción |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Compilación de producción en `dist/` |
| `npm run preview` | Vista previa de la compilación |
| `npm run lint` | Revisión con ESLint |

> El escáner usa la cámara, que los navegadores solo permiten en `localhost` o con HTTPS. Para probar desde un celular, usa la versión desplegada o un túnel HTTPS.

## Estructura del proyecto

```text
src/
├── pages/         Pantallas: Login, Catalogo, CrearEvento, Borradores,
│                  Visitante, MisBoletos, Validador, Administrador
├── components/    BarraNavegacion, EventCard, FormularioEvento,
│                  ResultadoValidacion, BannerInstalarPWA
├── services/      Acceso a Firestore: eventos, boletos, usuarios, validaciones, auth
├── hooks/         AuthProvider, useAuth, useEventos
├── logic/         Reglas de negocio de eventos
├── firebase.js    Inicialización de Firebase
└── App.jsx        Navegación por rol
public/            Iconos de la PWA y favicon
firestore.rules    Reglas de seguridad de Firestore
```

## Modelo de datos (Firestore)

| Colección | Contenido |
|---|---|
| `usuarios` | Perfil y rol de cada cuenta (el ID del documento es el UID de Authentication) |
| `eventos` | Eventos con su estado (`borrador`, `activo`/`publicado`, `finalizado`, `cancelado`) |
| `reservas` | Reservas hechas por los visitantes |
| `boletos` | Boletos con su `token` único y su estado (`vigente`, `utilizado`, `cancelado`) |
| `validaciones` | Historial de cada intento de validación y su resultado |

## Documentación adicional

- [`00-proyecto.md`](00-proyecto.md): descripción, problema y alcance
- [`01-requerimientos.md`](01-requerimientos.md): requerimientos
- [`02-modelo-datos.md`](02-modelo-datos.md): modelo de datos detallado
- [`03-arquitectura.md`](03-arquitectura.md): arquitectura
- [`04-prototipo.md`](04-prototipo.md): prototipo
- [`CONFIGURAR_FIREBASE_AUTH.md`](CONFIGURAR_FIREBASE_AUTH.md): asignación de roles

## Alcance y trabajo futuro

Es un prototipo para demostrar la viabilidad del flujo completo, desde la creación del evento hasta el registro de la entrada. Quedan fuera del alcance actual la integración con dispositivos físicos (torniquetes, lectores), las notificaciones y la conexión con sistemas institucionales.
