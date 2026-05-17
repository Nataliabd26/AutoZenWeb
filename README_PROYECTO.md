# AutoZen - Documentación General del Proyecto

## 1. Introducción y Propósito del Sistema
**AutoZen** es una plataforma web integral de última generación diseñada para la automatización, gestión y optimización del negocio de alquiler de vehículos (Car Rental). El propósito de este ecosistema es unificar en una arquitectura monolítica modular los flujos transaccionales del cliente final con las herramientas de gobernanza e inteligencia de negocio requeridas por los administradores corporativos. 

El sistema da respuesta a las necesidades del mercado actual permitiendo la reserva ágil, el filtrado dinámico por sucursales y la gestión segura de cobros digitales integrados.

---

## 2. Arquitectura de Software y Patrones de Diseño
El software se estructura bajo un enfoque de **Separación de Responsabilidades (Separation of Concerns)** claro, dividiendo la lógica en capas perfectamente desacopladas:

* **Frontend (Capa de Presentación):** Implementación SPA (Single Page Application) moderna basada en componentes web puros, con inyección de diseño fluido vía **Tailwind CSS**. No utiliza frameworks pesados, garantizando tiempos de carga ultrarrápidos y un renderizado limpio adaptado a múltiples dispositivos. La comunicación de datos se efectúa mediante scripts de arquitectura de módulos nativos de JavaScript (`type="module"`).
* **Backend (Capa de Servicios/API):** Arquitectura RESTful estructurada mediante scripts PHP independientes distribuidos de forma lógica por entidades (`api/routes/usuarios/`, `api/routes/vehiculos/`). Se eliminan las variables globales de sesión tradicionales de servidor en los flujos AJAX, migrando hacia el intercambio nativo de payloads crudos en formato **JSON (`application/json`)** procesados mediante `php://input`.
* **Capa de Persistencia:** Acceso a datos gestionado integralmente a través de la interfaz **PDO (PHP Data Objects)**. Esta configuración garantiza la inmunidad del sistema contra vulnerabilidades de Inyección SQL mediante el uso sistemático de sentencias preparadas y parametrizadas.

---

## 3. Modelo de Datos e Integridad Referencial
El esquema de persistencia se asienta sobre un motor relacional **MySQL (InnoDB)** optimizado, estructurado con estrictas reglas de integridad referencial:

* **Usuarios y Trabajadores:** Entidades segregadas para evitar la contaminación de roles. Las contraseñas se almacenan mediante el algoritmo criptográfico de nivel bancario **`PASSWORD_BCRYPT`** con salting dinámico autogestionado por el motor.
* **Reservas:** Actúa como la tabla de hechos central de la base de datos, vinculando dimensiones críticas como `Usuarios` y `Vehiculos`. Cuenta con políticas de borrado lógico y referencial (`ON DELETE SET NULL`) para mantener las estadísticas comerciales inalteradas si un usuario es purgado.
* **Favoritos:** Tabla relacional asociativa de cardinalidad *Muchos a Muchos* ($M:N$) con restricciones en cascada (`ON DELETE CASCADE`) encargada de sincronizar en tiempo real el interés del consumidor con el stock disponible.

---

## 4. Lineamientos de Estilo y Filosofía de Diseño
La interfaz de AutoZen ha sido concebida bajo la filosofía de **Diseño Premium Minimalista**:
* **Tipografía:** Uso prioritario de la familia tipográfica *Inter* para maximizar la legibilidad en pantallas densas de datos técnicos, combinada con acentos en *Pacifico* para dotar de identidad a la marca.
* **Paleta de Colores:** Basada en tonos sobrios del espectro *Slate* (pizarras) combinados con colores de acento *Indigo* de alta gama para destacar los elementos de llamada a la acción (CTA).
* **UX por Pasos (Wizard):** Implementación de layouts dinámicos guiados por transiciones y clases de ocultamiento nativo (`step-hidden`), eliminando la fatiga cognitiva del usuario al fragmentar la captura de datos complejos en micro-fases interactivas.