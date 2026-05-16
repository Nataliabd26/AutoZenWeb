/**
 * src/app.js
 * Orquestador principal de la interfaz de usuario de AutoZen.
 * * Gestiona la lógica dinámica de la página:
 * - Control de acceso y personalización del Navbar.
 * - Carga del catálogo con sistema de expansión (Ver más/Ver menos).
 * - Sincronización de favoritos en tiempo real.
 * - Gestión de estados de reserva y alertas.
 */

import { UserController } from '../../Controllers/UserController.js';
import { VehiclesController } from '../../Controllers/VehiclesController.js';
import { FavoriteController } from '../../Controllers/FavoriteController.js';

const vehiclesController = new VehiclesController();
const userController = new UserController();
const favoriteController = new FavoriteController();

const BASE_IMG_URL = window.location.origin + "/AutoZenWeb/AutoZenWeb/public/vehicles_images/";

/**
 * FUNCIÓN DE INICIO
 */
async function init() {
    console.log(" AutoZen: Iniciando experiencia premium...");
    
    const user = userController.getCurrentUser();
    renderNavbar(user);

    const container = document.getElementById('vehicle-container');
    if (container) {
        await loadVehicleCatalog(container);
    }

    checkUrlNotifications();
    
    if (sessionStorage.getItem('reservaExito') === 'true') {
        showStatusAlert(" ¡Reserva confirmada! Buen viaje.");
        sessionStorage.removeItem('reservaExito'); 
    }
}

/**
 * RENDERIZADO DE LA BARRA DE NAVEGACIÓN
 */
function renderNavbar(user) {
    const authNav = document.getElementById('auth-nav');
    const userMenu = document.getElementById('user-menu-central');
    
    if (!authNav || !userMenu) return;

    authNav.innerHTML = ''; 

    if (user && user.nombre) {
        userMenu.classList.remove('hidden');
        userMenu.classList.add('flex'); 
        
        const wrapper = document.createElement('div');
        wrapper.className = "flex items-center gap-4";

        const welcome = document.createElement('span');
        welcome.className = "text-sm font-bold text-marine uppercase tracking-wider hidden sm:block";
        welcome.innerHTML = `Hola, ${user.nombre}`;

        const btnLogout = document.createElement('button');
        btnLogout.className = "btn-auth-custom flex items-center gap-2";
        btnLogout.innerHTML = `<i class="ri-shut-down-line text-red-500"></i> Salir`;
        btnLogout.onclick = () => userController.logout();

        wrapper.append(welcome, btnLogout);
        authNav.append(wrapper);
    } else {
        userMenu.classList.add('hidden');
        authNav.innerHTML = `
            <div class="flex items-center gap-2">
                <a href="../login.html" class="btn-auth-custom">Entrar</a>
                <a href="../signup.html" class="btn-auth-custom">Registro</a>
            </div>
        `;
    }
}

/**
 * CARGA DEL CATÁLOGO DE VEHÍCULOS
 * Reforzado: Selección precisa de elementos ocultos y extracción segura del array.
 */
async function loadVehicleCatalog(container) {
    try {
        let vehicles = await vehiclesController.renderVehicleList();
        const user = userController.getCurrentUser();
        const btnVerTodosContainer = document.getElementById('container-ver-todos');
        const btnShow = document.getElementById('show-all-vehicles');
        
        // ===================================================================
        // PARCHE DE SEGURIDAD CRÍTICO: Normalizar la respuesta de la API
        // ===================================================================
        if (vehicles && !Array.isArray(vehicles)) {
            vehicles = vehicles.vehiculos || vehicles.vehicles || vehicles.data || [];
        }
        if (!vehicles || !Array.isArray(vehicles)) {
            vehicles = [];
        }
        // ===================================================================

        let userFavorites = [];
        if (user) {
            try {
                userFavorites = await favoriteController.getUserFavorites(user.id);
            } catch (e) {
                console.warn(" Error al recuperar favoritos.");
            }
        }

        container.innerHTML = ''; 

        if (vehicles.length === 0) {
            container.innerHTML = '<p class="col-span-full text-center py-20 text-slate-400 italic">No hay vehículos disponibles.</p>';
            if (btnVerTodosContainer) btnVerTodosContainer.classList.add('hidden');
            return;
        }

        const template = document.getElementById('vehicle-card-template');

        // Generamos todas las tarjetas de la base de datos
        vehicles.forEach((v, index) => {
            const clone = template.content.cloneNode(true);
            const cardWrapper = clone.querySelector('.vehicle-card');
            const vehicleId = v.ID || v.id; 

            // Aplicamos la ocultación a partir del 4º coche (index >= 3)
            if (index >= 3) {
                // Forzamos el display:none con una clase específica
                cardWrapper.style.display = 'none'; 
                cardWrapper.classList.add('vehicle-hidden-item');
            }

            // Datos del vehículo
            const imgElement = clone.querySelector('.card-img');
            const fileName = v.imagenRuta ? v.imagenRuta.split(/[\\/]/).pop() : 'car.png';
            imgElement.src = BASE_IMG_URL + fileName;

            clone.querySelector('.card-title').textContent = `${v.marca || v.Marca} ${v.modelo || v.Modelo}`;
            clone.querySelector('.card-transmission').textContent = v.transmision || v.Transmision || 'Auto';
            clone.querySelector('.card-city').textContent = v.ciudad || v.Ciudad || 'España';
            clone.querySelector('.card-price').textContent = `${parseFloat(v.precio || v.Precio).toFixed(2)}€`;

            // Favoritos
            const favBtn = clone.querySelector('.favorite-btn');
            const heartIcon = clone.querySelector('.heart-icon');
            const isAlreadyFav = userFavorites.some(fav => parseInt(fav.ID || fav.id) === parseInt(vehicleId));
            
            if (isAlreadyFav) {
                heartIcon.classList.replace('ri-heart-line', 'ri-heart-fill');
                heartIcon.classList.add('text-red-500');
            }

            favBtn.onclick = async (e) => {
                e.preventDefault();
                if (!user) {
                    showStatusAlert(" Identifícate para favoritos");
                    return;
                }
                const isFav = heartIcon.classList.contains('ri-heart-fill');
                const result = await favoriteController.toggleFavorite(user.id, vehicleId, isFav);
                if (result?.success) {
                    heartIcon.classList.toggle('ri-heart-fill', !isFav);
                    heartIcon.classList.toggle('ri-heart-line', isFav);
                    heartIcon.classList.toggle('text-red-500', !isFav);
                }
            };

            clone.querySelector('.reserve-btn').onclick = () => handleReserve(vehicleId);

            container.appendChild(clone);
        });

        // Lógica de expansión REFORZADA
        if (vehicles.length > 3) {
            if (btnVerTodosContainer) btnVerTodosContainer.classList.remove('hidden');
            let isExpanded = false;

            if (btnShow) {
                btnShow.onclick = () => {
                    // Buscamos todos los elementos con nuestra clase de ocultación
                    const hiddenElements = container.querySelectorAll('.vehicle-hidden-item');
                    
                    if (!isExpanded) {
                        // MOSTRAR TODOS
                        hiddenElements.forEach(el => {
                            el.style.display = 'block'; // Forzamos visibilidad
                            el.classList.remove('hidden'); // Por si Tailwind interfiere
                            el.classList.add('animate-up');
                        });
                        btnShow.textContent = "Ver menos vehículos";
                        isExpanded = true;
                    } else {
                        // VER SOLO 3
                        hiddenElements.forEach(el => {
                            el.style.display = 'none';
                            el.classList.remove('animate-up');
                        });
                        btnShow.textContent = "Ver todos los vehículos";
                        isExpanded = false;
                        // Volvemos arriba para que el usuario no se quede perdido al final de la página
                        document.getElementById('catalogo').scrollIntoView({ behavior: 'smooth' });
                    }
                };
            }
        } else {
            if (btnVerTodosContainer) btnVerTodosContainer.classList.add('hidden');
        }

    } catch (error) {
        console.error("Error cargando el catálogo:", error);
    }
}

/**
 * GESTIÓN DE RESERVAS
 * Corregido: Uso de backticks y variable correcta (vehicleId)
 */
async function handleReserve(vehicleId) {
    const user = userController.getCurrentUser();
    if (!user) {
        showStatusAlert(" Inicia sesión para continuar");
        return;
    }
    
    // Guardamos en sesión por seguridad y redirigimos con el ID real
    sessionStorage.setItem('selectedVehicleId', vehicleId);
    window.location.href = `reservas.html?id=${vehicleId}`;
}

/**
 * ALERTAS
 */
function showStatusAlert(mensaje) {
    const alerta = document.createElement('div');
    alerta.className = "fixed bottom-10 left-1/2 -translate-x-1/2 z-[100] bg-slate-900 text-white px-8 py-4 rounded-2xl font-bold shadow-2xl animate-up text-sm";
    alerta.innerHTML = `<span>${mensaje}</span>`;
    document.body.appendChild(alerta);
    setTimeout(() => {
        alerta.style.opacity = "0";
        setTimeout(() => alerta.remove(), 500);
    }, 3000);
}

/**
 * NOTIFICACIONES URL
 */
function checkUrlNotifications() {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('update') === 'success') {
        showStatusAlert(" Perfil actualizado correctamente");
    }
}

document.addEventListener('DOMContentLoaded', init);