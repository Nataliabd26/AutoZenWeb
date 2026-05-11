/**
 * src/app.js
 * Orquestador principal de la interfaz de usuario de AutoZen.
 * Gestiona:
 * - Renderizado de la barra de navegación dinámica.
 * - Carga y filtrado del catálogo de vehículos.
 * - Sincronización de favoritos en tiempo real.
 * - Gestión de estados (Reserva nueva vs Edición).
 */

import { VehiclesController } from './Infrastructure/Controllers/VehiclesController.js';
import { UserController } from './Infrastructure/Controllers/UserController.js';
import { FavoriteController } from './Infrastructure/Controllers/FavoriteController.js';

// Instanciamos los controladores
const vehiclesController = new VehiclesController();
const userController = new UserController();
const favoriteController = new FavoriteController();

/**
 * CONFIGURACIÓN DE RUTAS
 * Ajustamos la ruta base para las imágenes de los vehículos.
 */
const BASE_IMG_URL = window.location.origin + "/AutoZenWeb/AutoZenWeb/vehicles_images/";

/**
 * FUNCIÓN DE INICIO
 */
async function init() {
    console.log("🚀 AutoZen: Iniciando experiencia premium...");
    
    // 1. Identificamos al usuario y preparamos el Navbar
    const user = userController.getCurrentUser();
    renderNavbar(user);

    // 2. Cargamos el catálogo si estamos en la página principal
    const container = document.getElementById('vehicle-container');
    if (container) {
        await loadVehicleCatalog(container);
    }

    // 3. Revisamos notificaciones pendientes en la URL
    checkUrlNotifications();
    
    // 4. Feedback de reserva exitosa
    if (sessionStorage.getItem('reservaExito') === 'true') {
        showStatusAlert("✨ ¡Reserva confirmada! Buen viaje.");
        sessionStorage.removeItem('reservaExito'); 
    }
}

/**
 * RENDERIZADO DE LA BARRA DE NAVEGACIÓN
 * Limpiamos botones redundantes y activamos el menú de usuario.
 */
function renderNavbar(user) {
    const authNav = document.getElementById('auth-nav');
    const userMenu = document.getElementById('user-menu-central');
    
    if (!authNav || !userMenu) return;

    authNav.innerHTML = ''; 

    if (user && user.nombre) {
        // Mostramos el menú central (Mis Reservas, Favoritos, Perfil) definido en el HTML
        userMenu.classList.remove('hidden');
        userMenu.classList.add('flex'); 
        
        const wrapper = document.createElement('div');
        wrapper.className = "flex items-center gap-4";

        // Saludo personalizado con el nombre del usuario
        const welcome = document.createElement('span');
        welcome.className = "text-sm font-medium text-slate-700 hidden sm:block";
        welcome.innerHTML = `Hola, <span class="font-bold text-blue-600">${user.nombre}</span>`;

        // Botón de cierre de sesión estilizado
        const btnLogout = document.createElement('button');
        btnLogout.className = "bg-slate-900 text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-red-600 transition-all shadow-sm active:scale-95";
        btnLogout.textContent = 'Cerrar Sesión';
        btnLogout.onclick = () => {
            userController.logout();
        };

        wrapper.append(welcome, btnLogout);
        authNav.append(wrapper);
    } else {
        // Si no hay usuario, ocultamos el menú central y mostramos Login/Registro
        userMenu.classList.add('hidden');
        userMenu.classList.remove('flex');
        authNav.innerHTML = `
            <div class="flex items-center gap-2">
                <a href="login.html" class="text-sm font-bold text-slate-600 hover:text-blue-600 px-3 py-2 transition-colors">Entrar</a>
                <a href="signup.html" class="bg-blue-600 text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-slate-900 transition-all shadow-md">Registro</a>
            </div>
        `;
    }
}

/**
 * CARGA DEL CATÁLOGO DE VEHÍCULOS
 * Inyecta las tarjetas de coches con sus estados de favoritos.
 */
async function loadVehicleCatalog(container) {
    try {
        const vehicles = await vehiclesController.renderVehicleList();
        const user = userController.getCurrentUser();
        
        let userFavorites = [];
        if (user) {
            try {
                userFavorites = await favoriteController.getUserFavorites(user.id);
            } catch (e) {
                console.warn("⚠️ No se pudieron cargar los favoritos, continuando...");
            }
        }

        container.innerHTML = ''; 

        if (!vehicles || vehicles.length === 0) {
            container.innerHTML = '<p class="col-span-full text-center py-20 text-slate-400 italic">No hay vehículos disponibles en este momento.</p>';
            return;
        }

        const template = document.getElementById('vehicle-card-template');

        vehicles.forEach(v => {
            const clone = template.content.cloneNode(true);
            const vehicleId = v.ID || v.id; 

            // Gestión de Imagen
            const imgElement = clone.querySelector('.card-img');
            const fileName = v.imagenRuta ? v.imagenRuta.split(/[\\/]/).pop() : 'car.png';
            imgElement.src = BASE_IMG_URL + fileName;
            imgElement.alt = `${v.marca} ${v.modelo}`;

            // Datos del vehículo
            clone.querySelector('.card-title').textContent = `${v.marca} ${v.modelo}`;
            clone.querySelector('.card-transmission').textContent = v.transmision || 'Automático';
            clone.querySelector('.card-city').textContent = v.ciudad || 'Madrid';
            clone.querySelector('.card-price').textContent = `${parseFloat(v.precio).toFixed(2)}€`;

            // Lógica de Favoritos (Icono del corazón)
            const favBtn = clone.querySelector('.favorite-btn');
            const heartIcon = clone.querySelector('.heart-icon');
            const isAlreadyFav = userFavorites.some(fav => parseInt(fav.ID || fav.id) === parseInt(vehicleId));
            
            if (isAlreadyFav) {
                heartIcon.setAttribute('fill', 'currentColor');
                heartIcon.classList.add('text-red-500');
            }

            favBtn.onclick = async (e) => {
                e.preventDefault();
                if (!user) {
                    showStatusAlert("🔒 Identifícate para guardar favoritos");
                    return;
                }
                const currentlyFav = heartIcon.getAttribute('fill') === 'currentColor';
                try {
                    const result = await favoriteController.toggleFavorite(user.id, vehicleId, currentlyFav);
                    if (result && result.success) {
                        const willBeFav = !currentlyFav;
                        heartIcon.setAttribute('fill', willBeFav ? 'currentColor' : 'none');
                        heartIcon.classList.toggle('text-red-500', willBeFav);
                        showStatusAlert(willBeFav ? "❤️ Añadido a favoritos" : "💔 Eliminado de favoritos");
                    }
                } catch (err) {
                    console.error("Error al procesar el favorito:", err);
                }
            };

            // Botón de Reserva (Detecta si estamos editando)
            const btnReserva = clone.querySelector('.reserve-btn');
            if (sessionStorage.getItem('editandoReserva') === 'true') {
                btnReserva.textContent = "Cambiar vehículo";
                btnReserva.classList.replace('bg-slate-900', 'bg-blue-600');
            }

            btnReserva.onclick = () => handleReserve(vehicleId);

            container.appendChild(clone);
        });
    } catch (error) {
        console.error("Fallo crítico en el catálogo:", error);
        container.innerHTML = '<p class="col-span-full text-center py-20 text-red-500 font-bold">Error al conectar con la base de datos.</p>';
    }
}

/**
 * GESTIÓN DE RESERVAS
 * Prepara los datos y redirige al formulario de reserva/edición.
 */
async function handleReserve(vehicleId) {
    const user = userController.getCurrentUser();
    if (!user) {
        showStatusAlert("🔑 Inicia sesión para continuar");
        return;
    }

    // Guardamos el ID del coche elegido
    sessionStorage.setItem('selectedVehicleId', vehicleId);
    
    // Si veníamos de una edición, el JS de reservas.html ya sabe cómo actuar
    window.location.href = 'reservas.html';
}

/**
 * ALERTAS DE ESTADO (Toasts)
 */
function showStatusAlert(mensaje) {
    const alerta = document.createElement('div');
    alerta.className = "fixed bottom-10 left-1/2 -translate-x-1/2 z-[100] bg-slate-900 text-white px-8 py-4 rounded-2xl font-bold shadow-2xl flex items-center gap-3 animate-bounce border border-slate-700 text-sm";
    alerta.innerHTML = `<span>${mensaje}</span>`;
    document.body.appendChild(alerta);
    
    setTimeout(() => {
        alerta.style.transition = "all 0.5s ease";
        alerta.style.opacity = "0";
        alerta.style.transform = "translate(-50%, 20px)";
        setTimeout(() => alerta.remove(), 500);
    }, 3000);
}

/**
 * NOTIFICACIONES POR URL
 */
function checkUrlNotifications() {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('update') === 'success') {
        showStatusAlert("✅ Perfil actualizado correctamente");
    }
}

// Inicializar la aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', init);