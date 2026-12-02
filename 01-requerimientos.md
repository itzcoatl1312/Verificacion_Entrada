# Requerimientos e historias de usuario

## 1. Roles

| Rol | Descripción | Responsabilidades principales |
|---|---|---|
<<<<<<< Updated upstream
| Administrador | Gestiona los eventos de la plataforma. | Crear, editar, publicar, activar, finalizar y cancelar eventos. |
| Validador | Realiza la validación en el punto de acceso. | Consultar eventos activos y validar los códigos QR de acceso. |
=======
| Administrador | Gestiona la plataforma. | Crear, editar,publicar y cancelar eventos.|
| Validador | Realiza la validación en el punto de acceso. | Consultar los eventos, activar eventos y validar los codigos Qr de acceso|
>>>>>>> Stashed changes
| Visitante | Persona que solicita ingresar. | Consultar el catálogo de eventos, revisar sus detalles, registrarse y obtener sus boletos QR para presentarlos en el acceso. |

## 2. Requerimientos funcionales

- **RF-01. Autenticación:** El sistema debe permitir que el personal autorizado inicie sesión.
<<<<<<< Updated upstream
- **RF-02. Cuentas y roles:** Las cuentas se crean en Firebase Authentication y los perfiles y roles se configuran directamente en Firestore; la aplicación no administra usuarios ni asigna roles.
- **RF-03. Gestión de eventos:** El administrador debe poder crear, consultar y editar eventos.
=======
- **RF-02. Gestión de eventos:** El administrador debe poder crear, consultar y editar eventos.
>>>>>>> Stashed changes

- **RF-03. Publicacion de Eventos:** El administrador debe poder guardar eventos como borradores o publicarlos para que sean visibles en el catalogo publico

- **RF-04. Catalogo de eventos** El sistema debe mostrar los eventos publicados y permitir a los visitantes consultar su información

- **RF-05 Activacion de eventos** El administrador debe poder activar un evento que tenga asignado, habilitando la validacion de Codigos Qr

- **RF-07 Generacion de Codigo QR** El sistema debe generar un Codigo Qr unico para cada boleto o registro de acceso, asociado al evento.

- **RF-08. Validación de QR:** el validador debe poder escanear un código y consultar su estado.

- **RF-09. Control de vigencia:** el sistema debe identificar códigos vencidos o cancelados.
- **RF-07. Control de uso:** cuando una autorización sea de un solo uso, el sistema debe impedir que se utilice nuevamente después de una entrada válida.
- **RF-08. Historial:** el sistema debe guardar los intentos de validación y permitir que el administrador consulte el historial.

## 3. Requerimientos no funcionales

- **RNF-01. Usabilidad:** La interfaz debe ser clara, intuitiva y sencilla para los distintos roles del sistema.
- **RNF-02. Seguridad:** Las funciones administrativas y de organización deben estar protegidas mediante autenticación y permisos de acceso.
- **RNF-03. Integridad:** Cada evento y boleto debe contar con un identificador único que permita relacionar correctamente la información almacenada.

- **RNF-04. Disponibilidad:** La plataforma debe estar disponible durante los periodos de consulta, administración y operación de los eventos.

- **RNF-05. Trazabilidad:** Las validaciones deben conservar fecha, hora y resultado.

- **RNF-06. Compatibilidad:** La interfaz debe poder utilizarse desde navegadores web actuales y adaptarse a pantallas de escritorio y móviles.

- **RNF-07. Compatibilidad:** El sistema debe responder oportunamente a las consultas del catálogo y a las solicitudes de validación de códigos QR.

## 4. Historias de usuario prioritarias

| ID | Historia de usuario | Criterio de aceptación |
|---|---|---|
| HU-01 | Como administrador, quiero crear eventos para publicar actividades disponibles para los visitantes. | El evento queda guardado con sus datos y un estado inicial de borrador. |
| HU-02 | Como administrador, quiero publicar un evento para que los visitantes puedan consultarlo en el catálogo. | El evento publicado aparece en el catálogo público. |
| HU-03 | Como visitante, quiero consultar los eventos disponibles para conocer sus características y decidir a cuáles asistir. | El catálogo muestra los eventos publicados y sus detalles. |
| HU-04 | Como visitante, quiero obtener un boleto QR para presentar mi entrada al evento. | El sistema genera un QR único asociado al boleto y al evento correspondiente. |
| HU-05 | Como administrador, quiero activar un evento publicado para habilitar la validación de boletos. | El evento cambia a estado activo y permite validar sus códigos QR. |
| HU-06 | Como validador, quiero escanear un código QR para comprobar si un boleto permite el acceso. | El sistema muestra claramente si el acceso está autorizado o rechazado. |
| HU-07 | Como sistema, quiero impedir la reutilización de un QR de un solo uso. | Después de una validación exitosa, un segundo intento se rechaza. |
| HU-08 | Como administrador, quiero cancelar un evento para evitar que se sigan utilizando sus boletos. | El evento cambia a estado cancelado y sus boletos dejan de permitir el acceso. |
| HU-09 | Como administrador, quiero consultar el historial para revisar los movimientos registrados. | Se muestran fecha, hora, autorización y resultado de cada intento. |

## 5. Reglas de negocio

1. Solamente el administrador puede crear eventos y modificar su información administrativa.
2. Las cuentas se crean en Firebase Authentication y los perfiles/roles se administran en Firestore, fuera de la aplicación.
3. Los eventos deben contar con un estado: borrador, publicado, activo, finalizado o cancelado.
4. Los eventos en estado borrador no deben aparecer en el catálogo público.
5. Los eventos publicados deben aparecer en el catálogo, pero todavía no deben permitir la validación de accesos.
6. Cada boleto debe estar asociado a un evento y contar con un identificador único.
7. Cada código QR debe corresponder a un boleto registrado en el sistema.
8. Los eventos con capacidad limitada no deben permitir la emisión de boletos por encima de los lugares disponibles.
9. Un boleto utilizado, cancelado o vencido no debe permitir un nuevo acceso.
10. Cada intento de validación debe generar un registro, incluso cuando el acceso sea rechazado.
11. La cancelación de un evento debe invalidar sus boletos para futuras entradas.
12. Un evento finalizado no debe aceptar nuevas validaciones.








