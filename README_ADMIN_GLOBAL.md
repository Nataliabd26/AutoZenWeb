# AutoZen - Manual del Sistema: Rol Administrador Global

Este documento técnico describe las atribuciones institucionales, la lógica operacional y los privilegios de gobernanza total delegados en el **Administrador Global** del ecosistema **AutoZen**. Este rol actúa como la máxima autoridad de control en la plataforma, con capacidades irrestrictas de lectura, escritura y modificación estructural sobre todas las entidades de la base de datos.

---

## 1. Lógica y Filosofía del Rol
El Administrador Global representa la capa estratégica y analítica de la organización. A diferencia de los operarios de sucursal, este perfil no está adscrito a una localización física específica (`ID_filial IS NULL`), lo que le otorga una visibilidad analítica en formato "macro" sobre la totalidad del negocio. Sus funciones principales comprenden la supervisión contable cruzada, la expansión de la infraestructura física del negocio y la auditoría interna de la flota general.

---

## 2. Operaciones Soportadas y Operaciones CRUD

### A. Gobernanza de Infraestructura (Gestión de Filiales)
El Administrador es la única entidad autorizada para alterar la tabla `Filiales`. Sus operaciones incluyen:
* **Creación (Create):** Alta de nuevas sucursales operativas proporcionando Nombre, Dirección, Ciudad, Email institucional, Teléfono y designando al Encargado responsable.
* **Actualización (Update):** Modificación de datos de contacto de la filial o reasignación de líderes de sucursal debido a reestructuraciones de personal.
* **Eliminación (Delete):** Cierre de sucursales del sistema, implementando políticas de integridad referencial (`ON DELETE SET NULL`) para salvaguardar el histórico de los trabajadores que estuvieron adscritos a dicha sede.

### B. Gestión de Capital Humano (Trabajadores)
* **Control de Personal:** Registro y edición de cuentas dentro de la tabla `Trabajadores`. El Administrador Global asigna de forma selectiva los roles (`Rol ENUM('administrador', 'administrador_filial')`) y vincula contractualmente a los administradores de filial a su respectivo `ID_filial`.
* **Auditoría de Accesos:** Gestión de credenciales encriptadas para el ecosistema de empleados corporativos.

### C. Control de Inventario Corporativo (Vehículos)
Aunque los administradores locales pueden sugerir modificaciones, el Administrador Global posee capacidades globales sobre la tabla `Vehiculos` para:
* Inyectar nuevos activos al inventario definiendo sus características esenciales y la ruta de recursos gráficos estáticos (`imagenRuta`).
* Dar de baja vehículos obsoletos, siniestrados o vendidos fuera de la plataforma comercial.
* Supervisar los ratios de kilometraje y realizar actualizaciones de la política de precios por día a nivel nacional.

### D. Auditoría Financiera y Operativa (Reservas y Usuarios)
* **Visibilidad Consolidada:** Acceso analítico a la tabla central `Reservas` sin restricciones geográficas. Puede auditar la facturación total generada mediante métodos convencionales o digitales (Tarjeta, Bizum) para la declaración de impuestos y balances contables anuales.
* **Supervisión de Cuentas:** Monitoreo y saneamiento de registros de clientes en la tabla `Usuarios` ante incidencias de seguridad o duplicación indebida de identidad.