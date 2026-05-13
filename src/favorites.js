import { FavoriteController } from './Infrastructure/Controllers/FavoriteController.js';
import { UserController } from './Infrastructure/Controllers/UserController.js';

const favoriteController = new FavoriteController();
const userController = new UserController();

async function initFavorites() {
    const user = userController.getCurrentUser();
    const container = document.getElementById('favorites-container');
    const emptyState = document.getElementById('empty-state');
    const template = document.getElementById('vehicle-card-template');

    if (!user) {
        window.location.href = 'login.html';
        return;
    }

    try {
        const favorites = await favoriteController.getUserFavorites(user.id);
        container.innerHTML = ''; 

        if (favorites.length === 0) {
            if (emptyState) emptyState.classList.remove('hidden');
            return;
        }

        if (emptyState) emptyState.classList.add('hidden');

        favorites.forEach(vehicle => {
            const clone = template.content.cloneNode(true);

            // 1. Asignación de datos (Tu código base que funciona)
            clone.querySelector('.card-img').src = vehicle.imagenRuta; 
            clone.querySelector('.card-title').textContent = `${vehicle.Marca} ${vehicle.Modelo}`;
            clone.querySelector('.card-transmission').textContent = vehicle.Transmision;
            clone.querySelector('.card-city').textContent = vehicle.Ciudad;
            clone.querySelector('.card-price').textContent = `${parseFloat(vehicle.Precio).toFixed(2)}€`;

            // 2. Acción de eliminar (Corazón)
            clone.querySelector('.favorite-btn').onclick = async () => {
                await favoriteController.toggleFavorite(user.id, vehicle.ID, true);
                initFavorites(); 
            };

            // 3. Redirección a Reservas con ID
            const btnReserva = clone.querySelector('button:not(.favorite-btn)');
            if (btnReserva) {
                btnReserva.onclick = () => {
                    // Pasamos el ID directamente en la URL para que reservas.html lo reconozca
                    const vehicleId = vehicle.ID;
                    window.location.href = `reservas.html?id=${vehicleId}`;
                };
            }

            container.appendChild(clone);
        });
    } catch (e) {
        console.error("Error en favoritos:", e);
    }
}

document.addEventListener('DOMContentLoaded', initFavorites);