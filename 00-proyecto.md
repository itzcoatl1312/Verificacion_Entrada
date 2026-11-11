# Prototipo web para gestión y validación de accesos mediante códigos QR

## 1. Descripción del proyecto

El proyecto consiste en desarrollar un prototipo web que permita administrar y validar accesos mediante códigos QR. La plataforma busca facilitar el control de entradas, reducir los registros manuales y consultar la información de los accesos desde un sistema centralizado.

## 2. Problema

Los procesos manuales de registro y revisión de accesos pueden ocasionar demoras, errores de captura, registros duplicados y dificultades para identificar si una persona cuenta con autorización para ingresar. Además, cuando la información se encuentra dispersa, consultar quién ingresó y cuándo puede resultar complicado.

## 3. Usuarios del sistema

- **Administrador:** registra usuarios, configura autorizaciones y consulta el historial.
- **Personal de seguridad:** escanea los códigos QR y revisa el resultado de la validación.
- **Visitante o usuario autorizado:** recibe y presenta su código QR para solicitar el acceso.

## 4. Solución propuesta

Desarrollar una aplicación web que permita:

1. Registrar y consultar usuarios.
2. Crear autorizaciones de acceso.
3. Generar un código QR asociado a cada autorización.
4. Validar el código QR al momento del ingreso.
5. Mostrar si el acceso está autorizado, vencido, cancelado o ya utilizado.
6. Guardar un registro de cada intento de validación.

## 5. Objetivo general

Construir un prototipo web que demuestre el proceso de gestión y validación de accesos mediante códigos QR, desde la creación de una autorización hasta el registro del resultado de la entrada.

## 6. Alcance del prototipo

El prototipo contempla la gestión básica de usuarios y autorizaciones, la generación y lectura de códigos QR, la validación de su estado y la consulta de un historial. La implementación final de medidas adicionales —como integración con dispositivos físicos, notificaciones o conexión con sistemas institucionales— podrá considerarse como trabajo futuro.

## 7. Flujo general

1. El administrador registra al visitante o usuario.
2. El administrador crea una autorización con sus condiciones.
3. El sistema genera un código QR asociado a esa autorización.
4. El visitante presenta el código QR.
5. El personal de seguridad escanea el código.
6. El sistema verifica su validez y muestra el resultado.
7. El sistema registra la fecha, el resultado y el responsable de la validación.
