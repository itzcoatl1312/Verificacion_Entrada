# Prototipo web para gestión y validación de accesos mediante códigos QR

## 1. Descripción del proyecto

El proyecto consiste en desarrollar un prototipo web que permita administrar y validar accesos mediante códigos QR. La plataforma busca facilitar el control de entradas, reducir los registros manuales y consultar la información de los accesos desde un sistema centralizado.

## 2. Problema

El control de acceso en eventos suele presentar vulnerabilidades asociadas al uso indebido de entradas, tales como la clonación, la reventa no autorizada y el ingreso en fechas no correspondientes. Estas incidencias no solo generan fricción con los asistentes, sino que dificultan la logística organizativa, debido a la necesidad de verificar manualmente la autenticidad de los boletos y controlar el flujo de personas. 


## 3. Usuarios del sistema

- **Administrador:** crea los eventos.
- **Visitante:** que reserva su boleto y presenta su código
- **validador:** lo escanea en la entrada

## 4. Solución propuesta

Desarrollar una aplicación web que permita:

Para abordar esta problemática, se desarrollará un prototipo web con React y JavaScript, integrado a Firebase como base de datos en tiempo real, diseñado para la gestión de eventos y la validación de boletos mediante códigos QR únicos y dinámicos. Este proyecto busca demostrar la viabilidad técnica y operativa de la solución, sentando las bases para su futura escalabilidad en eventos de mayor concurrencia.

1. Consultar los perfiles de usuario y sus roles configurados en Firebase.
2. Crear autorizaciones de acceso.
3. Generar un código QR asociado a cada autorización.
4. Validar el código QR al momento del ingreso.
5. Mostrar si el acceso está autorizado, vencido, cancelado o ya utilizado.

## 5. Objetivo general

Construir un prototipo web que demuestre el proceso de gestión y validación de accesos mediante códigos QR, desde la creación de una autorización hasta el registro del resultado de la entrada.

## 6. Alcance del prototipo

El prototipo contempla la gestión de eventos, la reserva de boletos, la generación y lectura de códigos QR, la validación de su estado y la consulta de un historial. Las cuentas y sus roles se administran directamente en Firebase; no se modifican desde el panel de la aplicación. La implementación final de medidas adicionales —como integración con dispositivos físicos, notificaciones o conexión con sistemas institucionales— podrá considerarse como trabajo futuro.

## 7. Flujo general

1. El administrador crea y publica un evento.
2. El visitante reserva un boleto para el evento.
3. El sistema genera un código QR asociado al boleto.
4. El visitante presenta el código QR.
5. El personal validador escanea o ingresa el código.
6. El sistema verifica su validez y muestra el resultado.
7. El sistema registra la fecha, el resultado y el responsable de la validación.
