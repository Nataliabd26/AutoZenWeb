# AutoZen - Manual del Sistema: Rol Administrador de Filial

Este documento define las competencias, limitaciones y flujos operacionales que delimitan el alcance de los **Administradores de Filial** dentro de la plataforma **AutoZen**. Este rol ha sido diseñado bajo un estricto principio de aislamiento de datos y especialización local.

---

## 1. Lógica y Limitación del Rol
El Administrador de Filial es un perfil directivo de carácter táctico-operativo, geolocalizado y restringido a las dependencias de su sucursal de origen (`ID_filial` específico). 

* **Principio de Menor Privilegio:** Un administrador asignado a la *Filial Barcelona* no posee permisos para consultar, modificar ni interferir en la flota, trabajadores o flujos analíticos pertenecientes a la *Filial Madrid* o *Filial Sevilla*.
* **Misión Operativa:** Guía su enfoque en garantizar la máxima disponibilidad de la flota bajo su tutela, supervisar el estado físico de los vehículos de su zona geográfica y auditar las reservas concurrentes que inician o finalizan en su establecimiento.

---

## 2. Operaciones Soportadas e Interacción Local

### A. Gestión y Control de Inventario Local (Vehículos)
* **Control de Stock Regional:** Modificación de las tuplas en la tabla `Vehiculos` que coincidan exactamente con la propiedad `Ciudad` de su filial asignada.
* **Actualizaciones de Estado:** Registro del kilometraje actualizado devuelto por los clientes tras la finalización de un contrato de alquiler.
* **Supervisión Visual:** Asociación de imágenes representativas de los activos disponibles en la base de datos local para la correcta renderización en el frontend del cliente.

### B. Gestión de Reservas y Conciliación In Situ
* **Auditoría de Contratos de Alquiler:** Consulta de los registros de la tabla `Reservas` asociados a los vehículos asignados a su ciudad.
* **Validación de Métodos de Pago:** Coordinación de la entrega de llaves físicas tras la verificación en el backend del método seleccionado por el cliente:
    * **Efectivo:** Cobro físico e introducción manual de confirmación de recepción en caja.
    * **Tarjeta / Bizum:** Validación de los datos fiscales y telefónicos del pagador registrados en el sistema (`NombrePagador`, `DniPagador`, `TelefonoPagador`).

### C. Interacción y Gestión de Clientes Locales
* **Soporte Operativo:** Acceso de lectura a las fichas de los clientes (`Usuarios`) que posean transacciones activas o agendadas en su filial, facilitando las labores de comunicación directa mediante los campos de contacto (`Telefono`, `Email`) ante retrasos o anomalías en la devolución del activo.