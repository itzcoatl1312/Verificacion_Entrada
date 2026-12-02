# Prototipo web y demostración

## 1. Objetivo del prototipo

Mostrar visualmente el funcionamiento de la plataforma de gestión y validación de accesos mediante códigos QR. El prototipo debe permitir recorrer el proceso desde la publicación de un evento y la reserva de un boleto hasta la respuesta que recibe el personal validador.

## 2. Pantallas principales

### 2.1 Inicio de sesión

Permite iniciar sesión con una cuenta creada en Firebase Authentication. El sistema consulta en Firestore el perfil y el rol configurados y muestra las funciones correspondientes.

Elementos:
- Campo de correo o nombre de usuario.
- Campo de contraseña.
- Botón para iniciar sesión.
- Mensajes de error o confirmación.

### 2.2 Panel administrativo

Permite administrar eventos y consultar el historial de accesos. La gestión de cuentas y roles se realiza directamente en Firebase, no desde este panel.

Elementos:
- Estado de los eventos.
- Acciones válidas para publicar, activar, finalizar o cancelar eventos.
- Historial de accesos.

### 2.3 Cuentas y roles en Firebase
Las cuentas se crean en Firebase Authentication y sus perfiles se configuran en Firestore usando el UID como ID del documento.

Elementos:
- Documento `usuarios/{UID}`.
- Campos de perfil: nombre, correo, rol y estado.

### 2.4 Gestión y generación de códigos QR

Permite al visitante reservar un boleto para un evento publicado y consultar el QR asociado.

Elementos:
- Evento y estado del boleto.
- Visualización del código QR generado.

### 2.5 Escáner y validación

Es la pantalla utilizada por el validador para leer los códigos QR después de seleccionar el evento.

Elementos:
- Área de lectura mediante cámara o entrada de prueba.
- Resultado de la validación.
- Identificación de la autorización, cuando sea válida.
- Motivo del rechazo, cuando corresponda.
- Opción para realizar una nueva lectura.

### 2.6 Historial de accesos

Permite consultar los intentos de entrada registrados.

Elementos:
- Fecha y hora.
- Persona o autorización relacionada.
- Validador que realizó la validación.
- Resultado.
- Motivo del rechazo, si aplica.

## 3. Flujo de navegación

```mermaid
flowchart TD
<<<<<<< Updated upstream
    A[Inicio de sesión] --> B{Rol configurado en Firebase}
    B -->|Administrador| C[Administrar eventos e historial]
    B -->|Validador| D[Validar QR]
    B -->|Visitante| E[Reservar y consultar boletos]
    E --> F[Mostrar código QR]
    D --> G{Validar boleto}
    G -->|Válido| H[Acceso autorizado]
    G -->|Inválido| I[Acceso rechazado]
=======
    A[Inicio de sesión] --> B{Rol del usuario}

    B -->|Administrador| C[Catálogo de eventos]
    B -->|Visitante| D[Catálogo de eventos]
    B -->|Validador| E[Sección de validación]

    C --> F[Crear evento]
    F --> G{Guardar evento}
    G -->|Borrador| H[Gestión de borradores]
    G -->|Publicar| I[Evento en catálogo]

    D --> J[Consultar evento]
    J --> K[Reservar boleto]
    K --> L[Generar boleto y código QR]
    L --> M[Mis boletos]

    E --> N[Seleccionar evento]
    N --> O[Escanear o ingresar código]
    O --> P{Validar boleto}
    P -->|Autorizado| Q[Marcar boleto como utilizado]
    P -->|Rechazado| R[Mostrar motivo]
    Q --> S[Registrar validación]
    R --> S
>>>>>>> Stashed changes
```

## 4. Demostración propuesta

La demostración debe recorrer un caso completo y mostrar al menos un resultado autorizado y uno rechazado.

1. **Configuración:** las cuentas y sus roles se preparan en Firebase.
2. **Evento:** el administrador publica un evento.
3. **Reserva:** el visitante reserva un boleto y el sistema genera un QR único.
4. **Validación exitosa:** el validador ingresa el código y el sistema muestra “Acceso autorizado”.
5. **Segundo intento:** si el código es de un solo uso, se vuelve a escanear y el sistema muestra “Acceso rechazado: código utilizado”.
6. **Historial:** se consulta el registro de ambos intentos.

## 5. Criterios para considerar funcional el prototipo

- Se puede iniciar sesión con los roles definidos.
- Las cuentas y los roles se configuran en Firebase.
- El administrador puede crear y publicar eventos.
- El sistema genera un QR único.
- El módulo de validación identifica códigos válidos e inválidos.
- Se muestra el motivo del rechazo.
- Los intentos de validación quedan registrados.
- El historial permite consultar los resultados.

## 6. Guion breve para la exposición de cinco minutos

| Tiempo | Apartado | Qué explicar |
|---|---|---|
| 0:00–0:50 | Proyecto | Problema, usuarios y solución propuesta. |
| 0:50–1:50 | Requerimientos | Roles, funciones e historias de usuario prioritarias. |
| 1:50–2:50 | Modelo de datos | Entidades, relaciones y responsables de la información. |
| 2:50–3:50 | Arquitectura | Frontend, backend, base de datos y flujo de validación. |
| 3:50–5:00 | Prototipo | Pantallas y demostración de un acceso autorizado y uno rechazado. |

## 7. Resultado esperado

<<<<<<< Updated upstream
Al finalizar la demostración, debe quedar claro cómo se configura el acceso en Firebase, cómo se publica un evento, cómo se obtiene un boleto QR, cómo se valida en el punto de entrada y cómo queda documentado el resultado.
=======
El prototipo integra las funciones principales para gestionar eventos y controlar el acceso mediante boletos con códigos QR. El desarrollo contempla el registro y autenticación de usuarios, la publicación de eventos, la reservación de boletos y su posterior validación la lógica de validación permite identificar boletos no reconocidos, cancelados o previamente utilizados, además de registrar los resultados de los intentos de acceso. Estas funciones constituyen la base del sistema propuesto para reducir la duplicidad de boletos y mejorar el control de entrada a eventos.
>>>>>>> Stashed changes
