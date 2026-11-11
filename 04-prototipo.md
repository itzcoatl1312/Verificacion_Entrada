# Prototipo web y demostración

## 1. Objetivo del prototipo

Mostrar visualmente el funcionamiento de la plataforma de gestión y validación de accesos mediante códigos QR. El prototipo debe permitir recorrer el proceso desde el registro de una persona hasta la respuesta que recibe el personal de seguridad al escanear su código.

## 2. Pantallas principales

### 2.1 Inicio de sesión

Permite que el administrador y el personal de seguridad ingresen con sus credenciales. El sistema identifica el rol y muestra las funciones correspondientes.

Elementos:
- Campo de correo o nombre de usuario.
- Campo de contraseña.
- Botón para iniciar sesión.
- Mensajes de error o confirmación.

### 2.2 Panel administrativo

Presenta un resumen de la operación y accesos directos a los módulos principales.

Elementos:
- Total de usuarios registrados.
- Autorizaciones vigentes.
- Accesos validados.
- Últimos movimientos.
- Accesos a usuarios, autorizaciones e historial.

### 2.3 Gestión de usuarios

Permite registrar y consultar a las personas que utilizarán el sistema.

Elementos:
- Formulario de registro.
- Nombre y datos de contacto.
- Rol y estado.
- Tabla de usuarios registrados.
- Acciones para editar o desactivar.

### 2.4 Gestión y generación de códigos QR

Permite crear una autorización para una persona y generar el código QR correspondiente.

Elementos:
- Selección del usuario.
- Fecha de inicio y vencimiento.
- Tipo de uso: único o múltiple.
- Estado de la autorización.
- Visualización del código QR generado.

### 2.5 Escáner y validación

Es la pantalla utilizada por el personal de seguridad para leer los códigos QR.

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
- Personal que realizó la validación.
- Resultado.
- Motivo del rechazo, si aplica.

## 3. Flujo de navegación

```mermaid
flowchart TD
    A[Inicio de sesión] --> B{Rol}
    B -->|Administrador| C[Panel administrativo]
    B -->|Seguridad| D[Escáner QR]
    C --> E[Gestión de usuarios]
    C --> F[Gestión de autorizaciones]
    F --> G[Generar código QR]
    C --> H[Historial de accesos]
    D --> I[Escanear código]
    I --> J{Validar autorización}
    J -->|Válida| K[Acceso autorizado]
    J -->|Inválida| L[Acceso rechazado]
    K --> M[Guardar registro]
    L --> M
```

## 4. Demostración propuesta

La demostración debe recorrer un caso completo y mostrar al menos un resultado autorizado y uno rechazado.

1. **Registro:** el administrador registra a una persona.
2. **Autorización:** crea un permiso de acceso con una fecha de vigencia.
3. **Generación:** el sistema genera un código QR único.
4. **Validación exitosa:** el personal de seguridad escanea el código y el sistema muestra “Acceso autorizado”.
5. **Segundo intento:** si el código es de un solo uso, se vuelve a escanear y el sistema muestra “Acceso rechazado: código utilizado”.
6. **Historial:** se consulta el registro de ambos intentos.

## 5. Criterios para considerar funcional el prototipo

- Se puede iniciar sesión con los roles definidos.
- El administrador puede registrar usuarios.
- Se puede crear una autorización asociada a un usuario.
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

Al finalizar la demostración, debe quedar claro cómo se registra una persona, cómo se genera su autorización, cómo se utiliza el código QR en el punto de entrada y cómo queda documentado el resultado de la validación.
