/**
 * src/Infrastructure/UI/Client/favorites.js
 * Gestión de la vista de vehículos favoritos del usuario.
 */
import { FavoriteController } from '../../Controllers/FavoriteController.js';
import { UserController } from '../../Controllers/UserController.js';

const favoriteController = new FavoriteController();
const userController = new UserController();

/**
 * CONFIGURACIÓN DE RUTA ABSOLUTA
 */
const BASE_IMG_URL = window.location.origin + "/AutoZenWeb/AutoZenWeb/public/vehicles_images/";

async function initFavorites() {
    const user = userController.getCurrentUser();
    const container = document.getElementById('favorites-container');
    const emptyState = document.getElementById('empty-state');
    const template = document.getElementById('vehicle-card-template');
    
    // Elementos del Header/Navbar
    const userNameDisplay = document.getElementById('user-name-display');
    const btnLogout = document.getElementById('logout-btn');

    // 1. Verificación de sesión
    if (!user) {
        window.location.href = '../login.html';
        return;
    }

    // 2. Configuración de UI del Navbar (Saludo y Logout)
    if (userNameDisplay) userNameDisplay.textContent = user.nombre;
    
    if (btnLogout) {
        btnLogout.onclick = (e) => {
            e.preventDefault();
            userController.logout();
        };
    }

    try {
        // Obtener la lista de favoritos
        const favorites = await favoriteController.getUserFavorites(user.id);
        
        // Limpiar contenedor antes de renderizar
        if (container) container.innerHTML = ''; 

        // 3. Gestión de estado vacío
        if (!favorites || favorites.length === 0) {
            if (emptyState) emptyState.classList.remove('hidden');
            return;
        }

        if (emptyState) emptyState.classList.add('hidden');

        // 4. Renderizado de tarjetas
        favorites.forEach(vehicle => {
            const clone = template.content.cloneNode(true);

            // --- GESTIÓN DE IMAGEN ---
            const imgElement = clone.querySelector('.card-img');
            
            // Extraemos solo el nombre del archivo
            const fileName = vehicle.imagenRuta ? vehicle.imagenRuta.split(/[\\/]/).pop() : 'car.png';
            
            imgElement.src = BASE_IMG_URL + fileName;
            imgElement.alt = `${vehicle.Marca} ${vehicle.Modelo}`;

            imgElement.onerror = function() {
                if (!this.src.includes('logo.png')) {
                    this.src = '../assets/img/logo.png';
                    this.classList.add('opacity-20', 'grayscale', 'p-4');
                }
            };

            // --- ASIGNACIÓN DE TEXTOS ---
            clone.querySelector('.card-title').textContent = `${vehicle.Marca} ${vehicle.Modelo}`;
            clone.querySelector('.card-transmission').textContent = vehicle.Transmision || 'Manual';
            clone.querySelector('.card-city').textContent = vehicle.Ciudad || 'Consultar';
            clone.querySelector('.card-price').textContent = `${parseFloat(vehicle.Precio).toFixed(2)}€`;

            // --- ACCIÓN DE ELIMINAR (Botón Corazón) ---
            const favBtn = clone.querySelector('.favorite-btn');
            const heartIcon = clone.querySelector('.heart-icon');
            
            if (heartIcon) {
                heartIcon.classList.replace('ri-heart-line', 'ri-heart-fill');
                heartIcon.classList.add('text-red-500');
            }

            favBtn.onclick = async (e) => {
                e.preventDefault();
                // Eliminamos de favoritos
                await favoriteController.toggleFavorite(user.id, vehicle.ID, true);
                // Refrescamos la vista para que la tarjeta desaparezca
                initFavorites(); 
            };

            // --- REDIRECCIÓN A RESERVAS ---
            const btnReserva = clone.querySelector('.reserve-btn') || clone.querySelector('button:not(.favorite-btn)');
            if (btnReserva) {
                btnReserva.onclick = () => {
                    const vehicleId = vehicle.ID;
                    window.location.href = `reservas.html?id=${vehicleId}`;
                };
            }

            container.appendChild(clone);
        });
    } catch (e) {
        console.error("Error al cargar favoritos:", e);
        if (container) {
            container.innerHTML = '<p class="text-center text-red-500 font-bold py-10">Error de conexión al cargar tus favoritos.</p>';
        }
    }
}

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', initFavorites);