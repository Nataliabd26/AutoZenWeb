/**
 * src/mis_reservas.js
 * Gestiona la visualización vertical de las reservas.
 * Ajustado para consumir 'ImagenUrl' generado por el backend PHP.
 */

import { UserController } from './Infrastructure/Controllers/UserController.js';
import { ReservationRepository } from './Infrastructure/Repositories/ReservationRepository.js';

const userController = new UserController();
const reservationRepository = new ReservationRepository();

async function initMisReservas() {
    const user = userController.getCurrentUser();
    const container = document.getElementById('reservas-container');
    
    if (!user) {
        window.location.href = 'login.html';
        return;
    }

    if (!container) return;

    try {
        const reservas = await reservationRepository.getByUserId(user.id);
        
        // DEBUG: Mira en la consola para ver que ahora llega 'ImagenUrl'
        console.log("Datos desde PHP:", reservas);

        container.innerHTML = ''; 
        container.className = "grid grid-cols-1 gap-6 max-w-3xl mx-auto px-4";

        if (Array.isArray(reservas) && reservas.length > 0) {
            reservas.forEach(res => {
                const card = document.createElement('div');
                card.className = "bg-white p-4 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-md transition-all flex items-center gap-6 group";

                // --- BLOQUE 1: IMAGEN ---
                const imgContainer = document.createElement('div');
                imgContainer.className = "w-32 h-24 sm:w-40 sm:h-28 flex-shrink-0 overflow-hidden rounded-[1.5rem] bg-slate-50";
                
                const img = document.createElement('img');
                img.className = "w-full h-full object-cover group-hover:scale-110 transition-transform duration-700";
                
                /**
                 * ¡CAMBIO CLAVE!
                 * Tu PHP ahora envía la URL ya cocinada en 'ImagenUrl'.
                 * Si por algún motivo falla, usamos el coche por defecto.
                 */
                img.src = res.ImagenUrl || res.imagenRuta || 'vehicles_images/car.png';
                img.alt = res.MarcaModelo;

                img.onerror = () => { 
                    img.src = 'vehicles_images/car.png'; 
                };
                
                imgContainer.appendChild(img);

                // --- BLOQUE 2: INFORMACIÓN ---
                const infoContainer = document.createElement('div');
                infoContainer.className = "flex-grow";

                const title = document.createElement('h3');
                title.className = "font-black text-xl text-slate-900 group-hover:text-blue-600 transition-colors";
                title.textContent = res.MarcaModelo;

                const dates = document.createElement('p');
                dates.className = "text-sm text-slate-400 font-bold mt-1";
                dates.textContent = `Del ${res.FechaInicio} al ${res.FechaFin}`;

                infoContainer.append(title, dates);

                // --- BLOQUE 3: BOTÓN ---
                const btnContainer = document.createElement('div');
                const btn = document.createElement('button');
                btn.className = "bg-[#0f172a] text-white px-5 py-3 rounded-2xl text-xs font-black hover:bg-blue-600 transition-all shadow-lg shadow-slate-100";
                btn.textContent = "Ver Detalle";
                
                btn.addEventListener('click', () => {
                    sessionStorage.setItem('reservaProvisional', JSON.stringify({
                        ...res,
                        VehiculoNombre: res.MarcaModelo
                    }));
                    sessionStorage.setItem('modoConsulta', 'true');
                    window.location.href = 'justificante.html';
                });

                btnContainer.appendChild(btn);

                card.append(imgContainer, infoContainer, btnContainer);
                container.appendChild(card);
            });
        } else {
            container.innerHTML = '<p class="text-center py-20 text-slate-400 font-bold">No tienes reservas.</p>';
        }
    } catch (error) {
        console.error("Error:", error);
    }
}

document.addEventListener('DOMContentLoaded', initMisReservas);