# AutoZen - Manual del Sistema: Rol Cliente

Este documento detalla el alcance, la lógica de negocio y las operaciones habilitadas en la plataforma **AutoZen** para el usuario final con rol de **Cliente**. El sistema ha sido diseñado bajo una arquitectura orientada al autoservicio integral, permitiendo la gestión autónoma del ciclo de vida del alquiler de vehículos.

---

## 1. Lógica y Flujo del Rol
El Cliente representa el núcleo comercial de la aplicación. Su interacción con el sistema sigue un flujo secuencial diseñado para maximizar la conversión y garantizar la integridad de los datos transaccionales:

1. **Autenticación en Dos Pasos (Signup):** Registro de credenciales de acceso seguras (correo y contraseña) seguido de la recopilación de datos de identidad (DNI, Teléfono, Nombre y Apellidos) obligatorios para la contratación legal del servicio.
2. **Descubrimiento y Filtrado:** Exploración de la flota disponible en tiempo real según la ubicación geográfica (Filiales) y especificaciones técnicas.
3. **Fidelización (Favoritos):** Persistencia de preferencias del usuario sin confirmación de reserva obligatoria.
4. **Transacción Directa (Pasarela de Reserva):** Bloqueo del activo e introducción de datos de pago mediante modalidades físicas o digitales integradas.

---

## 2. Operaciones Soportadas y Endpoints Relacionados

### A. Gestión de Identidad y Acceso
* **Registro Premium:** Flujo asíncrono optimizado que segmenta el formulario en fases para mitigar la tasa de abandono. Comunica directamente con el endpoint `api/routes/usuarios/signup.php` procesando los datos mediante estructuras JSON crudas para su posterior persistencia con hashing `BCRYPT` en la base de datos.
* **Inicio de Sesión:** Validación contra la tabla `Usuarios` que retorna un estado de sesión activo e inicializa las variables de entorno del cliente.

### B. Exploración Avanzada de la Flota
* **Visualización de Vehículos (`api/routes/vehiculos/`):** Consulta dinámica a la tabla `Vehiculos`. El cliente puede visualizar la ficha técnica completa (Marca, Modelo, Año, Kilometraje y Plazas) y detalles operativos como el tipo de transmisión (Manual/Automático), el precio por jornada y su disponibilidad geográfica vinculada a la ciudad de origen de las `Filiales` (Madrid, Barcelona, Sevilla).

### C. Sistema de Interés (Favoritos)
* **Persistencia de Preferencias:** Operaciones de inserción y eliminación atómica en la tabla relacional `Favoritos`. Asocia de forma binaria el `UsuarioID` con el `VehiculoID` seleccionado, permitiendo al cliente realizar un seguimiento de vehículos sin necesidad de navegar repetidamente por el catálogo general.

### D. Gestión del Ciclo de Reserva
* **Alta de Reservas (`api/routes/reservas/`):** Operación principal del negocio que inserta registros detallados en la tabla `Reservas`. El formulario exige la delimitación temporal (fecha y hora), calcula automáticamente el `ImporteTotal` según los días de renta y requiere la selección explícita de un método de pago (**Efectivo**, **Tarjeta** o la modalidad digital instantánea **Bizum**), vinculando los datos fiscales del pagador para su posterior conciliación.