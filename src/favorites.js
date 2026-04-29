/**
 * src/favorites.js
 */
import { FavoriteController } from './Infrastructure/Controllers/FavoriteController.js';
import { UserController } from './Infrastructure/Controllers/UserController.js';

const favoriteController = new FavoriteController();
const userController = new UserController();

async function initFavorites() {
    const user = userController.getCurrentUser();
    const container = document.getElementById('favorites-container');

    if (!user) {
        window.location.href = 'login.html';
        return;
    }

    try {
        const favorites = await favoriteController.getUserFavorites(user.id);
        container.innerHTML = ''; 

        if (favorites.length === 0) {
            renderEmptyState(container);
            return;
        }

        const template = document.getElementById('vehicle-card-template');

        favorites.forEach(vehicle => {
            const clone = template.content.cloneNode(true);

            const imgElement = clone.querySelector('.card-img');
            imgElement.src = vehicle.imagenRuta; 
            
            // Debug para ver en consola la URL final
            console.log("Cargando:", vehicle.imagenRuta);

            clone.querySelector('.card-title').textContent = `${vehicle.Marca} ${vehicle.Modelo}`;
            clone.querySelector('.card-transmission').textContent = vehicle.Transmision;
            clone.querySelector('.card-city').textContent = vehicle.Ciudad;
            clone.querySelector('.card-price').textContent = `${parseFloat(vehicle.Precio).toFixed(2)}€`;

            const favBtn = clone.querySelector('.favorite-btn');
            favBtn.onclick = async () => {
                if (confirm("¿Eliminar de favoritos?")) {
                    await favoriteController.toggleFavorite(user.id, vehicle.ID, true);
                    initFavorites(); 
                }
            };

            container.appendChild(clone);
        });
    } catch (e) {
        console.error(e);
    }
}

function renderEmptyState(container) {
    container.innerHTML = `<div class="col-span-full text-center py-20"><h2 class="text-xl font-bold">No tienes favoritos aún</h2></div>`;
}

document.addEventListener('DOMContentLoaded', initFavorites);