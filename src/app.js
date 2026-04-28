/**
 * src/app.js
 * Se encarga de inicializar los controladores y gestionar el DOM mediante templates.
 * Optimizado para navegación dinámica, persistencia de sesión y notificaciones.
 */

import { VehiclesController } from './Infrastructure/Controllers/VehiclesController.js';
import { UserController } from './Infrastructure/Controllers/UserController.js';

// Inicialización de controladores globales
const vehiclesController = new VehiclesController();
const userController = new UserController();

/**
 * Inicializa la aplicación al cargar el DOM.
 * Gestiona la identidad, el catálogo y las notificaciones de éxito.
 */
async function init() {
    console.log("AutoZen: Inicializando interfaz...");
    
    // 1. Gestionar Identidad del usuario (Barra de navegación)
    const user = userController.getCurrentUser();
    renderNavbar(user);

    // 2. Cargar Catálogo (solo si existe el contenedor en la página actual)
    const container = document.getElementById('vehicle-container');
    if (container) {
        await loadVehicleCatalog(container);
    }

    // 3. Detectar notificaciones por parámetros en la URL (ej: ?update=success)
    checkUrlNotifications();
}

/**
 * Revisa si existen parámetros en la URL para mostrar mensajes de confirmación.
 */
function checkUrlNotifications() {
    const urlParams = new URLSearchParams(window.location.search);
    
    if (urlParams.get('update') === 'success') {
        showStatusAlert("Perfil actualizado correctamente");
        
        // Limpiamos la URL para que el mensaje no reaparezca al refrescar
        window.history.replaceState({}, document.title, window.location.pathname);
    }
}

/**
 * Renderiza la barra de navegación dependiendo del estado de sesión del usuario.
 */
function renderNavbar(user) {
    const authNav = document.getElementById('auth-nav');
    const userMenu = document.getElementById('user-menu-central');
    
    if (!authNav || !userMenu) return;

    authNav.innerHTML = ''; // Limpiar contenedor

    if (user && user.nombre) {
        // --- ESTADO: USUARIO LOGUEADO ---
        userMenu.classList.remove('hidden');
        
        const welcome = document.createElement('span');
        welcome.className = "text-sm font-medium text-slate-600 italic";
        welcome.innerHTML = `Bienvenido, <strong>${user.nombre}</strong>`;
        
        const btnLogout = document.createElement('button');
        btnLogout.className = "ml-4 bg-slate-100 text-slate-700 px-4 py-2 rounded-xl text-xs font-bold hover:bg-red-50 hover:text-red-600 transition-all";
        btnLogout.textContent = 'Cerrar Sesión';
        btnLogout.onclick = () => {
            userController.logout();
            window.location.href = 'index.html';
        };

        authNav.append(welcome, btnLogout);
    } else {
        // --- ESTADO: VISITANTE ---
        userMenu.classList.add('hidden');
        authNav.innerHTML = `
            <div class="flex items-center gap-3">
                <a href="login.html" class="text-sm font-bold text-slate-600 hover:text-blue-600 px-4 py-2 transition-colors">Iniciar Sesión</a>
                <a href="signup.html" class="bg-slate-900 text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-blue-600 transition-all shadow-md">Registrarse</a>
            </div>
        `;
    }
}

/**
 * Carga y renderiza la lista de vehículos usando el Template HTML.
 */
async function loadVehicleCatalog(container) {
    try {
        const vehicles = await vehiclesController.renderVehicleList();
        container.innerHTML = ''; 

        if (!vehicles || vehicles.length === 0) {
            container.innerHTML = '<p class="text-center py-10 text-slate-400 italic">No hay vehículos disponibles en este momento.</p>';
            return;
        }

        const template = document.getElementById('vehicle-card-template');

        vehicles.forEach(v => {
            const clone = template.content.cloneNode(true);

            // Inyectar datos en el clon del template
            // La propiedad v.imagenRuta ya viene con la URL completa desde el repositorio
            clone.querySelector('.card-img').src = v.imagenRuta || 'https://via.placeholder.com/400x250';
            clone.querySelector('.card-img').alt = `${v.marca} ${v.modelo}`;
            clone.querySelector('.card-transmission').textContent = v.transmision || 'Manual';
            clone.querySelector('.card-title').textContent = `${v.marca} ${v.modelo}`;
            clone.querySelector('.card-city').textContent = v.ciudad || 'Disponibilidad inmediata';
            clone.querySelector('.card-price').textContent = `${v.precio}€`;

            const btn = clone.querySelector('.reserve-btn');
            btn.onclick = () => handleReserve(v.id);

            container.appendChild(clone);
        });

    } catch (error) {
        console.error("Error en el catálogo:", error);
        container.innerHTML = '<p class="text-center py-10 text-red-500 font-bold">Error al conectar con el servidor.</p>';
    }
}

/**
 * Lógica para mostrar una alerta visual flotante (Toast Notification).
 * @param {string} mensaje - El texto a mostrar.
 */
function showStatusAlert(mensaje) {
    const alerta = document.createElement('div');
    // Estilo elegante: Negro profundo, borde azul, centrado abajo con animación
    alerta.className = "fixed bottom-10 left-1/2 -translate-x-1/2 z-[100] bg-[#0f172a] text-white px-8 py-4 rounded-2xl font-bold shadow-2xl border border-blue-500/50 flex items-center gap-3 animate-bounce";
    alerta.innerHTML = `
        <div class="bg-blue-500 rounded-full p-1">
            <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"></path>
            </svg>
        </div>
        <span>${mensaje}</span>
    `;
    
    document.body.appendChild(alerta);

    // Auto-eliminar después de 4 segundos con efecto de desvanecimiento
    setTimeout(() => {
        alerta.classList.replace('animate-bounce', 'opacity-0');
        alerta.style.transition = "all 0.5s ease";
        setTimeout(() => alerta.remove(), 500);
    }, 4000);
}

/**
 * Lógica para procesar la intención de reserva de un vehículo.
 */
async function handleReserve(vehicleId) {
    const user = userController.getCurrentUser();
    
    if (!user) {
        alert("Para realizar una reserva, primero debes iniciar sesión en AutoZen.");
        window.location.href = 'login.html';
        return;
    }

    if (confirm("¿Estás seguro de que deseas confirmar la reserva de este vehículo?")) {
        const reservaData = {
            UsuarioID: user.id,
            VehiculoID: vehicleId,
            FechaInicio: new Date().toISOString().split('T')[0],
            HoraInicio: "10:00:00",
            FechaFin: new Date(Date.now() + 86400000).toISOString().split('T')[0],
            HoraFin: "10:00:00",
            MetodoPago: "TARJETA",
            ImporteTotal: 100 
        };

        try {
            const result = await vehiclesController.makeReservation(reservaData);
            if (result.success) {
                alert("¡Reserva confirmada! Enhorabuena por tu nuevo AutoZen.");
                window.location.href = 'reservas.html';
            } else {
                alert("No se pudo completar la reserva: " + result.message);
            }
        } catch (error) {
            alert("Ocurrió un error al procesar la reserva.");
        }
    }
}

// Escuchar la carga del DOM para arrancar la app
document.addEventListener('DOMContentLoaded', init);