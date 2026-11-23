# Asignar un rol a una cuenta

El rol no se configura en **Authentication**. Se asigna creando un documento de Firestore llamado exactamente igual que el UID de la cuenta.

## Si ya existe la cuenta en Authentication

1. En Firebase Console, abre **Authentication > Users** y copia el **UID** de la cuenta.
2. Abre **Firestore Database > Data**.
3. Si no existe la colección `usuarios`, selecciona **Iniciar colección** y escribe `usuarios`. Si ya existe, ábrela.
4. Selecciona **Agregar documento**. En **ID del documento**, pega el UID que copiaste. No uses un ID automático.
5. Agrega estos campos:

   | Campo | Tipo | Valor |
   |---|---|---|
   | `nombre` | string | Nombre de la persona |
   | `correo` | string | El mismo correo de Authentication |
   | `rol` | string | `administrador`, `validador` o `visitante` |
   | `estado` | boolean | `true` |

6. Guarda el documento y vuelve a iniciar sesión en la aplicación.

Ejemplo para una persona que valida boletos:

```text
Colección: usuarios
ID del documento: UID_COPIADO_DE_AUTHENTICATION
nombre: "Ana Pérez"        (string)
correo: "ana@ejemplo.com"  (string)
rol: "validador"           (string)
estado: true               (boolean)
```

El texto del rol debe escribirse exactamente así y en minúsculas:

- `administrador`: crear y administrar eventos y cuentas.
- `validador`: validar boletos.
- `visitante`: reservar y consultar sus boletos.

La aplicación busca `usuarios/{UID}`. Si el documento tiene un ID automático o el rol está escrito diferente, la cuenta aparecerá sin perfil válido.

## Si aún no tienes una cuenta de administrador

1. En **Authentication > Users**, selecciona **Agregar usuario** y crea una cuenta con correo y contraseña.
2. Copia el UID de esa cuenta.
3. Sigue los pasos de Firestore anteriores para crear `usuarios/{UID}` y asígnale `administrador`.
4. Inicia sesión con esa cuenta. Desde **Administración > Asignar rol a una cuenta** podrás guardar los perfiles de las demás cuentas, usando el UID de cada una.

Quien tenga acceso de administrador a la consola de Firebase también puede asignar o cambiar roles directamente editando el campo `rol` del documento `usuarios/{UID}`.

---

## Configuración inicial del proyecto

La aplicación inicia sesión con correo y contraseña y consulta el rol en Firestore.

## Conectar el proyecto

1. En Firebase Console, crea o abre el proyecto y registra una aplicación web en **Configuración del proyecto > General > Tus apps**.
2. En **Authentication > Sign-in method**, habilita **Correo electrónico/contraseña**.
3. En **Authentication > Settings > Authorized domains**, confirma el dominio de la aplicación y `localhost` para desarrollo.
4. Crea `.env.local` en la raíz y agrega la configuración web:

   ```env
   VITE_FIREBASE_API_KEY=valor_de_api_key
   VITE_FIREBASE_AUTH_DOMAIN=proyecto.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=identificador_del_proyecto
   VITE_FIREBASE_STORAGE_BUCKET=proyecto.firebasestorage.app
   VITE_FIREBASE_MESSAGING_SENDER_ID=valor_de_messaging_sender_id
   VITE_FIREBASE_APP_ID=valor_de_app_id
   ```

5. Reinicia Vite después de modificar el archivo. `.env.local` está excluido de Git; no publiques sus valores. La API key de Firebase identifica el proyecto, pero no protege los datos: la seguridad depende de Authentication y las reglas de Firestore.

Los visitantes también pueden registrarse desde la pantalla de inicio de sesión; el formulario les asigna únicamente el rol `visitante`. Los roles de administrador y validador se asignan desde Firebase Console o desde el panel de administración. La aplicación comprueba que el perfil exista, esté activo y tenga un rol válido.

## Reglas de Firestore

El archivo [`firestore.rules`](./firestore.rules) contiene las reglas usadas por los servicios de la aplicación. Incluye acceso por rol, lectura de boletos propios mediante consulta por UID y la actualización atómica del contador de boletos junto con la creación del boleto.

Antes de publicar:

1. Revisa las reglas en Firebase Console o en el Firebase Emulator Suite.
2. Prueba los tres perfiles y verifica que el visitante no pueda cambiar su rol ni modificar eventos.
3. Publica las reglas con Firebase CLI desde la raíz del proyecto:

   ```sh
   firebase deploy --only firestore:rules
   ```

El proyecto enlaza este archivo desde `firebase.json`. En el panel de administración, inicializa el contador de cada evento heredado antes de aceptar nuevas reservas; el proceso cuenta los boletos existentes que no estén cancelados.
