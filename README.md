# Qubi - Acceso a conciertos y eventos

Aplicación React y Firebase para publicar eventos, reservar boletos con códigos QR y validar accesos.

## Desarrollo local

1. Instala las dependencias con `npm install`.
2. Crea un archivo `.env` en la raíz y configura las variables `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_MESSAGING_SENDER_ID` y `VITE_FIREBASE_APP_ID`.
3. En Firebase Authentication, habilita el proveedor de correo y contraseña. Crea Firestore.
4. Inicia la aplicación con `npm run dev`.

Usa únicamente `.env` para la configuración local y no compartas ni subas sus valores al repositorio.

## Perfiles y permisos

La aplicación permite registrar cuentas de visitante. En Firebase Console, los documentos `usuarios/{UID}` se usan para activar cuentas y asignar manualmente los roles `administrador` o `validador`; el panel no administra usuarios ni puede asignar roles.

## Reservas, activación automática y despliegue

Las reservas se crean con una transacción de Firestore que valida el estado, la capacidad y las reservas duplicadas. Los visitantes pueden reservar mientras el evento está publicado; el QR se muestra cuando el administrador lo activa o cuando la función programada lo activa al llegar su fecha y hora de inicio. Hasta entonces, la reserva queda guardada y el QR permanece oculto; las reglas de Firestore impiden que el visitante lea el boleto antes de que el evento esté activo.

`functions/` contiene `activarEventosProgramados`, que revisa cada minuto los eventos publicados y activa los que ya llegaron a su fecha y hora de inicio, usando la zona horaria `America/Mexico_City`. Los eventos existentes deben tener el campo numérico `boletosEmitidos` inicializado con la cantidad de boletos ya emitidos; los eventos nuevos comienzan en `0`.

Instala las dependencias de Functions y despliega las reglas y la función al proyecto de Firebase correspondiente:

```powershell
npm --prefix functions install
firebase deploy --only firestore:rules,functions
```

Configura el proyecto correcto en Firebase CLI antes de desplegar. La función usa la región `us-central1`; las funciones programadas requieren un proyecto de Firebase con facturación habilitada (plan Blaze).

## Verificación

```powershell
npm run build
npm run lint
npm test
```
