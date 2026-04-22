/**
 * src/app.js
 * Main 
 * Se encarga de inicializar los controladores y gestionar la interacción con el DOM
 */

import { VehiclesController } from './Infrastructure/Controllers/VehiclesController.js';
import { UserController } from './Infrastructure/Controllers/UserController.js';

// Inicialización de los controladores
const vehiclesController = new VehiclesController();
const userController = new UserController();

/**
 * Función de inicialización que se ejecuta al cargar el DOM
 */
async function init() {
    console.log("AutoZen Web: Inicializando...");

    // 1. Gestión de la Identidad del Usuario
    const user = userController.getCurrentUser();
    renderNavbar(user);

    // 2. Carga del Catálogo de Vehículos
    const container = document.getElementById('vehicle-container');
    
    if (container) {
        // Mostramos un mensaje de carga inicial
        container.innerHTML = '<p class="loading text-center py-10">Cargando catálogo de AutoZen...</p>';

        try {
            // Obtenemos los vehículos del controlador (idFilial = null para ver todos)
            const vehicles = await vehiclesController.renderVehicleList();

            if (!vehicles || vehicles.length === 0) {
                container.innerHTML = '<p class="empty-msg text-center py-10 text-slate-400 italic">No hay vehículos disponibles en este momento.</p>';
                return;
            }

            // Limpiamos y pintamos las tarjetas con estilo Tailwind moderno
            container.innerHTML = '';
            vehicles.forEach(v => {
                const card = `
                    <div class="bg-white rounded-[2rem] overflow-hidden shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 border border-slate-50 group">
                        <div class="relative h-56 overflow-hidden bg-slate-100">
                            <img src="${v.imagenRuta}" 
                                alt="${v.marca} ${v.modelo}" 
                                class="w-full h-full object-contain p-4 group-hover:scale-110 transition-transform duration-500"
                                onerror="this.src='https://via.placeholder.com/400x250?text=Coche+AutoZen'">
                            <div class="absolute top-4 right-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest text-slate-500">
                                ${v.transmision}
                            </div>
                        </div>

                        <div class="p-8">
                            <div class="flex justify-between items-start mb-4">
                                <div>
                                    <h3 class="text-xl font-bold text-slate-900">${v.marca} ${v.modelo}</h3>
                                    <p class="text-sm text-slate-400 flex items-center gap-1">
                                        <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                                        ${v.ciudad}
                                    </p>
                                </div>
                            </div>

                            <div class="flex items-center justify-between mt-6 pt-6 border-t border-slate-50">
                                <div>
                                    <span class="text-3xl font-black text-zenPrimary">${v.precio}€</span>
                                    <span class="text-slate-400 text-xs font-bold">/ día</span>
                                </div>
                                <button onclick="handleReserve(${v.id})" 
                                        class="bg-slate-900 text-white px-6 py-3 rounded-2xl font-bold text-sm hover:bg-zenPrimary transition-colors shadow-lg shadow-slate-200">
                                    Reservar
                                </button>
                            </div>
                        </div>
                    </div>
                `;
                container.innerHTML += card;
            });

        } catch (error) {
            console.error("Error al cargar la interfaz de vehículos:", error);
            container.innerHTML = '<p class="error text-center py-10 text-red-500">Hubo un problema al conectar con el servidor.</p>';
        }
    }
}

/**
 * Renderiza o actualiza la barra de navegación según el estado de la sesión
 * @param {Object|null} user 
 */
function renderNavbar(user) {
    const authContainer = document.getElementById('auth-nav');
    if (!authContainer) return;

    if (user) {
        authContainer.innerHTML = `
            <div class="flex items-center gap-4">
                <span class="text-sm font-medium text-slate-600 italic">Bienvenido, <strong>${user.nombre}</strong></span>
                <button id="logout-btn" class="bg-slate-100 text-slate-700 px-4 py-2 rounded-xl text-xs font-bold hover:bg-red-50 hover:text-red-600 transition-all">Cerrar Sesión</button>
            </div>
        `;
        document.getElementById('logout-btn').addEventListener('click', () => {
            userController.logout();
        });
    } else {
        authContainer.innerHTML = `
            <div class="flex items-center gap-3">
                <a href="login.html" class="text-sm font-bold text-slate-600 hover:text-zenPrimary px-4 py-2">Iniciar Sesión</a>
                <a href="signup.html" class="bg-slate-900 text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-zenPrimary transition-all">Registrarse</a>
            </div>
        `;
    }
}

/**
 * Función global para manejar el clic en reservar
 * (Se expone a window para que el onclick del html pueda verla)
 */
window.handleReserve = async (vehicleId) => {
    const user = userController.getCurrentUser();
    
    if (!user) {
        alert("Debes iniciar sesión para realizar una reserva.");
        return;
    }

    // Por ahora, como es una demo rápida, simulamos fechas de hoy y mañana
    const reservaData = {
        idUsuario: user.id,
        idVehiculo: vehicleId,
        fechaInicio: new Date().toISOString().split('T')[0],
        fechaFin: new Date(Date.now() + 86400000).toISOString().split('T')[0], // +1 día
        precioTotal: 0 // El cálculo se puede hacer en el backend o aquí
    };

    if (confirm(`¿Confirmar reserva del vehículo ID: ${vehicleId}?`)) {
        const result = await vehiclesController.makeReservation(reservaData);
        
        if (result.success) {
            alert("¡Reserva realizada con éxito!");
        } else {
            alert("Error: " + result.message);
        }
    }
};

// Arrancamos la aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', init);