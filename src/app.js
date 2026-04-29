/**
 * src/app.js
 * 
 * Se encarga de conectar lo que el usuario ve con la lógica de los controladores
 * Gestiona el catálogo de coches, quién ha iniciado sesión y los favoritos
 */

import { VehiclesController } from './Infrastructure/Controllers/VehiclesController.js';
import { UserController } from './Infrastructure/Controllers/UserController.js';
import { FavoriteController } from './Infrastructure/Controllers/FavoriteController.js';

// Instanciamos los controladores para poder usarlos en toda la app
const vehiclesController = new VehiclesController();
const userController = new UserController();
const favoriteController = new FavoriteController();

/**
 * RUTA PARA IMÁGENES:
 * Debido a que el proyecto está en una carpeta doble (/AutoZenWeb/AutoZenWeb/),
 * definimos esta base para que el navegador siempre encuentre las fotos de los coches
 */
const BASE_IMG_URL = "http://localhost/AutoZenWeb/AutoZenWeb/vehicles_images/";

/**
 * FUNCIÓN DE ARRANQUE (init)
 * Se ejecuta cuando el navegador termina de cargar el HTML.
 */
async function init() {
    console.log("AutoZen: Sistema de navegación iniciado...");
    
    // 1. Miramos si hay alguien "logueado" para adaptar la barra de navegación
    const user = userController.getCurrentUser();
    renderNavbar(user);

    // 2. Si existe el contenedor de vehículos, cargamos el catálogo (solo en index.html)
    const container = document.getElementById('vehicle-container');
    if (container) {
        await loadVehicleCatalog(container);
    }

    // 3. Verificamos si hay que mostrar algún mensaje de éxito
    checkUrlNotifications();
}

/**
 * RENDERIZADO DE LA BARRA DE NAVEGACIÓN
 * Cambia dinámicamente entre mostrar "Iniciar Sesión" o el nombre del usuario.
 */
function renderNavbar(user) {
    const authNav = document.getElementById('auth-nav');
    const userMenu = document.getElementById('user-menu-central');
    
    if (!authNav || !userMenu) return;

    authNav.innerHTML = ''; 

    if (user && user.nombre) {
        // Usuario identificado: mostramos menú interno y bienvenida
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
        // Visitante: mostramos botones de acceso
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
 * CARGA DEL CATÁLOGO DE VEHÍCULOS
 * Pedimos los coches, los favoritos y dibuja las tarjetas.
 */
async function loadVehicleCatalog(container) {
    try {
        // Pedimos la lista de coches al controlador
        const vehicles = await vehiclesController.renderVehicleList();
        const user = userController.getCurrentUser();
        
        // Si hay usuario, traemos sus favoritos para saber qué corazones pintar de rojo
        let userFavorites = [];
        if (user) {
            try {
                userFavorites = await favoriteController.getUserFavorites(user.id);
            } catch (e) {
                console.warn("⚠️ No se pudieron sincronizar los favoritos del usuario.");
            }
        }

        container.innerHTML = ''; 

        if (!vehicles || vehicles.length === 0) {
            container.innerHTML = '<p class="text-center py-10 text-slate-400 italic">No hay vehículos disponibles en este momento.</p>';
            return;
        }

        const template = document.getElementById('vehicle-card-template');

        vehicles.forEach(v => {
            const clone = template.content.cloneNode(true);
            const vehicleId = v.ID || v.id; 

            // --- GESTIÓN DE LA IMAGEN ---
            const imgElement = clone.querySelector('.card-img');
            // Limpiamos la ruta 
            const fileName = v.imagenRuta ? v.imagenRuta.split(/[\\/]/).pop() : 'car.png';
            
            // Construimos la URL final apuntando a nuestra carpeta de imágenes
            imgElement.src = BASE_IMG_URL + fileName;
            imgElement.alt = `${v.marca} ${v.modelo}`;

            // --- RELLENO DE DATOS ---
            clone.querySelector('.card-title').textContent = `${v.marca} ${v.modelo}`;
            clone.querySelector('.card-transmission').textContent = v.transmision || 'Manual';
            clone.querySelector('.card-city').textContent = v.ciudad || 'Disponibilidad inmediata';
            clone.querySelector('.card-price').textContent = `${v.precio}€`;

            // --- LÓGICA DEL BOTÓN FAVORITOS ---
            const favBtn = clone.querySelector('.favorite-btn');
            const heartIcon = clone.querySelector('.heart-icon');

            // ¿Este coche ya es favorito? (Comparamos IDs como números)
            const isAlreadyFav = userFavorites.some(fav => parseInt(fav.ID) === parseInt(vehicleId));
            
            if (isAlreadyFav) {
                heartIcon.setAttribute('fill', 'currentColor');
                heartIcon.classList.add('text-red-500');
            }

            favBtn.onclick = async (e) => {
                e.preventDefault();
                e.stopPropagation();

                if (!user) {
                    showStatusAlert("¡Ups! Identifícate para guardar favoritos");
                    return;
                }

                const currentlyFav = heartIcon.getAttribute('fill') === 'currentColor';
                
                try {
                    // El toggleFavorite se encarga de llamar a addFavorite.php o removeFavorite.php
                    const result = await favoriteController.toggleFavorite(user.id, vehicleId, currentlyFav);
                    
                    if (result && result.success) {
                        const willBeFav = !currentlyFav;
                        heartIcon.setAttribute('fill', willBeFav ? 'currentColor' : 'none');
                        heartIcon.classList.toggle('text-red-500', willBeFav);
                        heartIcon.classList.toggle('text-slate-400', !willBeFav);
                        
                        showStatusAlert(willBeFav ? "Añadido a favoritos" : "Eliminado de favoritos");
                    }
                } catch (err) {
                    console.error("Error al procesar el favorito:", err);
                    showStatusAlert("Error de conexión con el servidor");
                }
            };

            // --- LÓGICA DE RESERVA ---
            const btnReserva = clone.querySelector('.reserve-btn');
            btnReserva.onclick = () => handleReserve(vehicleId);

            container.appendChild(clone);
        });

    } catch (error) {
        console.error("Fallo crítico en el catálogo:", error);
        container.innerHTML = '<p class="text-center py-10 text-red-500 font-bold">Error al conectar con la flota AutoZen. Inténtalo más tarde.</p>';
    }
}

/**
 * ALERTAS VISUALES
 * Muestra un mensaje flotante que desaparece a los 3 segundos
 */
function showStatusAlert(mensaje) {
    const alerta = document.createElement('div');
    // Estilo elegante: oscuro, bordes redondeados y animación de entrada
    alerta.className = "fixed bottom-10 left-1/2 -translate-x-1/2 z-[100] bg-slate-900 text-white px-8 py-4 rounded-2xl font-bold shadow-2xl flex items-center gap-3 animate-bounce border border-slate-700";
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
 * GESTIÓN DE RESERVAS
 * Pide confirmación al usuario y envía los datos al controlador de vehículos.
 */
async function handleReserve(vehicleId) {
    const user = userController.getCurrentUser();
    if (!user) {
        showStatusAlert("Inicia sesión para reservar este coche");
        return;
    }

    if (confirm("¿Confirmas que quieres reservar este vehículo?")) {
        const reservaData = {
            UsuarioID: user.id,
            VehiculoID: vehicleId,
            FechaInicio: new Date().toISOString().split('T')[0],
            HoraInicio: "10:00:00",
            FechaFin: new Date(Date.now() + 86400000).toISOString().split('T')[0],
            HoraFin: "10:00:00",
            MetodoPago: "TARJETA",
            ImporteTotal: 100 // Valor de ejemplo
        };

        try {
            const result = await vehiclesController.makeReservation(reservaData);
            if (result.success) {
                alert("¡Reserva realizada con éxito! Nos vemos pronto.");
                window.location.href = 'reservas.html';
            }
        } catch (error) {
            alert("Hubo un problema al procesar tu reserva.");
        }
    }
}

/**
 * NOTIFICACIONES POR URL
 */
function checkUrlNotifications() {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('update') === 'success') {
        showStatusAlert("✨ Perfil actualizado correctamente");
        // Limpiamos la URL para que no salga el mensaje al recargar
        window.history.replaceState({}, document.title, window.location.pathname);
    }
}

// Escuchamos el evento de carga 
document.addEventListener('DOMContentLoaded', init);