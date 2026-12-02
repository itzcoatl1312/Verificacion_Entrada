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

## Publicar reglas y reservas seguras

Las reglas de Firestore e índices están en `firestore.rules` y `firestore.indexes.json`. Las imágenes elegidas desde el dispositivo se comprimen en el navegador y se guardan como una cadena Data URL en el campo `imagen` del evento, limitada a 700 KB para mantenerse dentro del límite de tamaño de documento de Firestore. También puedes usar una URL de imagen existente. No se utiliza Firebase Storage. La Callable Function `reservarBoleto` valida el perfil, el estado del evento, la capacidad y las reservas duplicadas dentro de una transacción. Las escrituras de boletos y su contador se hacen en el servidor.

Los eventos ya existentes deben tener el campo numérico `boletosEmitidos` antes de recibir nuevas reservas. Inicialízalo con el número actual de boletos emitidos para ese evento (usa `0` si no tiene ninguno); los eventos nuevos ya incluyen el campo.

Instala las dependencias de Functions y despliega las reglas, índices y funciones al proyecto de Firebase correspondiente:

```powershell
npm --prefix functions install
firebase deploy --only firestore:rules,firestore:indexes,functions
```

La aplicación y la función usan la región `us-central1`. Configura el proyecto correcto en Firebase CLI antes de desplegar; las funciones de Firebase pueden requerir el plan Blaze.

## Verificación

```powershell
npm run build
npm run lint
npm test
```
