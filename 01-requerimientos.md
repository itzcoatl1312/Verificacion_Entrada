# Requerimientos e historias de usuario

## 1. Roles

| Rol | Descripción | Responsabilidades principales |
|---|---|---|
| Administrador | Gestiona la plataforma. | Registrar usuarios, crear o cancelar autorizaciones y consultar reportes. |
| Personal de seguridad | Realiza la validación en el punto de acceso. | Escanear códigos QR y consultar el resultado. |
| Visitante / usuario autorizado | Persona que solicita ingresar. | Recibir y presentar su código QR. |

## 2. Requerimientos funcionales

- **RF-01. Autenticación:** el sistema debe permitir que el personal autorizado inicie sesión.
- **RF-02. Gestión de usuarios:** el administrador debe poder registrar, consultar, editar y desactivar usuarios.
- **RF-03. Gestión de autorizaciones:** el administrador debe poder crear, consultar y cancelar autorizaciones de acceso.
- **RF-04. Generación de QR:** el sistema debe generar un código QR único asociado a una autorización.
- **RF-05. Validación de QR:** el personal de seguridad debe poder escanear un código y consultar su estado.
- **RF-06. Control de vigencia:** el sistema debe identificar códigos vencidos o cancelados.
- **RF-07. Control de uso:** cuando una autorización sea de un solo uso, el sistema debe impedir que se utilice nuevamente después de una entrada válida.
- **RF-08. Historial:** el sistema debe guardar los intentos de validación y permitir que el administrador consulte el historial.

## 3. Requerimientos no funcionales

- **RNF-01. Usabilidad:** las pantallas deben ser claras y sencillas para los distintos roles.
- **RNF-02. Seguridad:** las funciones administrativas deben estar protegidas mediante autenticación y permisos.
- **RNF-03. Integridad:** cada autorización debe tener un identificador único.
- **RNF-04. Disponibilidad:** la plataforma debe estar disponible durante el horario de operación previsto.
- **RNF-05. Trazabilidad:** las validaciones deben conservar fecha, hora y resultado.
- **RNF-06. Compatibilidad:** la interfaz debe poder utilizarse desde navegadores web actuales y adaptarse a pantallas de escritorio y móviles.

## 4. Historias de usuario prioritarias

| ID | Historia de usuario | Criterio de aceptación |
|---|---|---|
| HU-01 | Como administrador, quiero registrar usuarios para mantener un padrón de personas. | El usuario queda guardado y puede consultarse en el listado. |
| HU-02 | Como administrador, quiero crear una autorización para definir quién puede ingresar y durante qué periodo. | La autorización muestra usuario, vigencia y estado. |
| HU-03 | Como administrador, quiero generar un QR único para cada autorización. | El QR corresponde a una sola autorización y puede consultarse o presentarse. |
| HU-04 | Como visitante, quiero presentar mi QR para solicitar el acceso. | El código puede ser leído por el dispositivo de validación. |
| HU-05 | Como personal de seguridad, quiero escanear un QR para conocer si el acceso está permitido. | El sistema muestra claramente acceso autorizado o rechazado y su motivo. |
| HU-06 | Como sistema, quiero impedir la reutilización de un QR de un solo uso. | Después de una validación exitosa, un segundo intento se rechaza. |
| HU-07 | Como administrador, quiero consultar el historial para revisar los movimientos registrados. | Se muestran fecha, hora, autorización y resultado de cada intento. |

## 5. Reglas de negocio

1. Cada código QR debe estar asociado a una autorización registrada.
2. Una autorización debe tener un estado: pendiente, vigente, utilizada, vencida o cancelada.
3. Un código vencido o cancelado no debe permitir el acceso.
4. Las autorizaciones de un solo uso no pueden volver a utilizarse después de una validación exitosa.
5. Cada intento de validación debe generar un registro, incluso si el acceso es rechazado.
6. Solo los roles con permisos correspondientes pueden administrar usuarios y autorizaciones.
