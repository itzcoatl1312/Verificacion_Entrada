# Modelo de datos

## 1. Entidades principales

El modelo de datos organiza la información necesaria para administrar usuarios, autorizaciones, códigos QR y validaciones.

### Usuario

Almacena la información de las personas que interactúan con el sistema.

| Campo | Tipo sugerido | Descripción |
|---|---|---|
| id_usuario | UUID / entero | Identificador único. |
| nombre | Texto | Nombre de la persona. |
| correo | Texto | Correo de contacto o acceso. |
| identificacion | Texto | Identificador institucional, si aplica. |
| rol | Texto / catálogo | Administrador, seguridad o visitante. |
| estado | Booleano | Indica si el usuario está activo. |

**Responsable:** el administrador registra y actualiza los datos. El sistema asigna el identificador.

### Autorizacion

Representa el permiso de acceso concedido a una persona.

| Campo | Tipo sugerido | Descripción |
|---|---|---|
| id_autorizacion | UUID / entero | Identificador único. |
| id_usuario | UUID / entero | Usuario al que pertenece. |
| fecha_inicio | Fecha y hora | Inicio de vigencia. |
| fecha_fin | Fecha y hora | Fin de vigencia. |
| tipo_uso | Texto / catálogo | Un solo uso o múltiples usos. |
| estado | Texto / catálogo | Pendiente, vigente, utilizada, vencida o cancelada. |
| creado_por | UUID / entero | Administrador que creó la autorización. |

**Responsable:** el administrador crea o cancela la autorización; el sistema actualiza su estado de acuerdo con las validaciones y la vigencia.

### CodigoQR

Almacena la referencia al código asociado a una autorización. Se recomienda guardar un token aleatorio o identificador seguro, no información personal directamente dentro del QR.

| Campo | Tipo sugerido | Descripción |
|---|---|---|
| id_qr | UUID / entero | Identificador del registro QR. |
| id_autorizacion | UUID / entero | Autorización relacionada. |
| token | Texto | Valor único utilizado para validar el código. |
| fecha_generacion | Fecha y hora | Momento de creación. |
| estado | Texto / catálogo | Activo, revocado o expirado. |

**Responsable:** el sistema genera el token y el código QR. El administrador puede solicitar su revocación.

### RegistroAcceso

Guarda cada intento de validación realizado en el punto de entrada.

| Campo | Tipo sugerido | Descripción |
|---|---|---|
| id_registro | UUID / entero | Identificador del evento. |
| id_qr | UUID / entero | Código QR presentado. |
| id_personal | UUID / entero | Usuario de seguridad que realizó la validación. |
| fecha_hora | Fecha y hora | Momento del intento. |
| resultado | Texto / catálogo | Autorizado o rechazado. |
| motivo | Texto | Motivo del resultado, cuando corresponda. |

**Responsable:** el sistema genera el registro automáticamente. El personal de seguridad inicia la validación y puede consultar el resultado.

## 2. Relaciones

- Un **Usuario** puede tener muchas **Autorizaciones**.
- Una **Autorización** pertenece a un solo **Usuario**.
- Una **Autorización** tiene asociado un **Código QR**.
- Un **Código QR** puede aparecer en varios **Registros de acceso** si se permiten múltiples usos o intentos.
- Un integrante del **Personal de seguridad** puede generar muchos **Registros de acceso**.

## 3. Diagrama entidad-relación

```mermaid
erDiagram
    USUARIO ||--o{ AUTORIZACION : recibe
    USUARIO ||--o{ REGISTRO_ACCESO : valida
    AUTORIZACION ||--|| CODIGO_QR : genera
    CODIGO_QR ||--o{ REGISTRO_ACCESO : registra

    USUARIO {
        string id_usuario PK
        string nombre
        string correo
        string identificacion
        string rol
        boolean estado
    }

    AUTORIZACION {
        string id_autorizacion PK
        string id_usuario FK
        datetime fecha_inicio
        datetime fecha_fin
        string tipo_uso
        string estado
        string creado_por FK
    }

    CODIGO_QR {
        string id_qr PK
        string id_autorizacion FK
        string token
        datetime fecha_generacion
        string estado
    }

    REGISTRO_ACCESO {
        string id_registro PK
        string id_qr FK
        string id_personal FK
        datetime fecha_hora
        string resultado
        string motivo
    }
```

## 4. Consideraciones de integridad y seguridad

- Los identificadores principales deben ser únicos.
- Las claves foráneas deben garantizar que no existan autorizaciones sin usuario.
- El token del QR debe ser difícil de adivinar y no debe contener datos personales legibles.
- La validación debe comprobar la vigencia, el estado y el tipo de uso de la autorización.
- El registro de acceso debe conservar los intentos rechazados para mantener la trazabilidad.
