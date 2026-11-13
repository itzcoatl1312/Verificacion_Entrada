# Configurar Firebase para publicar eventos sin iniciar sesión

Esta guía configura el proyecto para que la aplicación pueda leer y crear eventos en Cloud Firestore sin solicitar una cuenta. El acceso público permite que cualquier persona que conozca la aplicación pueda enviar eventos; úsalo solo mientras sea apropiado para tu prototipo.

## 1. Crear o seleccionar un proyecto de Firebase

1. Abre [Firebase Console](https://console.firebase.google.com/).
2. Crea un proyecto o selecciona el que usará la aplicación.
3. En la configuración del proyecto, agrega una aplicación web (`</>`).
4. Copia los valores de configuración de Firebase para esa aplicación. No publiques ni compartas el archivo `.env`.

## 2. Configurar las variables locales

En la raíz del proyecto, crea o completa el archivo `.env` con los valores de la aplicación web:

```env
VITE_FIREBASE_API_KEY=tu_api_key
VITE_FIREBASE_AUTH_DOMAIN=tu_proyecto.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=tu_project_id
VITE_FIREBASE_STORAGE_BUCKET=tu_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=tu_sender_id
VITE_FIREBASE_APP_ID=tu_app_id
```

Los nombres deben coincidir exactamente. No agregues comillas salvo que sean necesarias por el formato del valor. Este proyecto usa estas variables en `src/firebase.js`.

## 3. Crear la base de datos de Firestore

1. En Firebase Console, abre **Firestore Database**.
2. Selecciona **Crear base de datos** y completa el asistente.
3. Elige una ubicación cercana a las personas que usarán la aplicación.
4. Cuando la base esté creada, abre la pestaña **Reglas**.

## 4. Configurar reglas para lectura y creación públicas

En las reglas de Firestore, dentro de `match /databases/{database}/documents`, agrega el bloque `match /eventos/{id}`. Por ejemplo, las reglas completas pueden quedar así:

```text
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /eventos/{id} {
      allow read: if true;
      allow create: if request.resource.data.keys().hasAll([
          "nombre", "descripcion", "categoria", "imagen", "fecha",
          "horaInicio", "horaFin", "ubicacion", "capacidadLimitada",
          "capacidad", "estado", "creadoEn"
        ])
        && request.resource.data.keys().hasOnly([
          "nombre", "descripcion", "categoria", "imagen", "fecha",
          "horaInicio", "horaFin", "ubicacion", "capacidadLimitada",
          "capacidad", "estado", "creadoEn", "creadoPor"
        ])
        && request.resource.data.nombre is string
        && request.resource.data.descripcion is string
        && request.resource.data.categoria is string
        && request.resource.data.imagen is string
        && request.resource.data.fecha is string
        && request.resource.data.horaInicio is string
        && request.resource.data.horaFin is string
        && request.resource.data.ubicacion is string
        && request.resource.data.capacidadLimitada is bool
        && request.resource.data.estado in ["publicado", "borrador"]
        && request.resource.data.creadoEn == request.time
        && (!("creadoPor" in request.resource.data)
          || request.resource.data.creadoPor is string);
      allow update, delete: if false;
    }
  }
}
```

Pulsa **Publicar** para guardar las reglas.

Estas reglas dejan que cualquier visitante lea todos los documentos de `eventos`, incluidos los borradores, y cree documentos con los campos que usa el formulario. No permiten editar ni borrar documentos. Si ya hay otras reglas que también coinciden con `eventos`, revisa que no concedan permisos más amplios: los permisos coincidentes se combinan y una regla permisiva puede dejar pasar una operación.

## 5. Reiniciar y probar la aplicación

1. Guarda `.env`.
2. Detén el servidor de desarrollo si estaba ejecutándose y vuelve a iniciarlo con `npm run dev`. Vite lee las variables al arrancar.
3. Crea un evento y pulsa **Publicar evento**.
4. Revisa en **Firestore Database → Datos** que aparezca en la colección `eventos` con `estado: "publicado"`.
5. Comprueba que aparece en el catálogo. También puedes probar **Guardar borrador**; se almacenará con `estado: "borrador"`.

Si aparece un error de permisos, confirma que las reglas se publicaron en el proyecto correcto y que `VITE_FIREBASE_PROJECT_ID` apunta al mismo proyecto.

## Limitaciones importantes del modo público

- No se necesita ni se configura Firebase Authentication para crear eventos.
- Cualquier persona puede crear eventos mediante la aplicación o una llamada directa a Firebase. Las reglas validan campos básicos, pero no evitan spam ni sustituyen la autenticación.
- La lectura pública permite descargar también los borradores; el catálogo solo los oculta visualmente.
- Como la edición y eliminación están denegadas, cancelar eventos desde la aplicación fallará con estas reglas.
- No uses estas reglas para datos privados o para un servicio público sin agregar controles contra abuso y permisos adecuados.
