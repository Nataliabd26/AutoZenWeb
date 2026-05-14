/**
 * src/Infrastructure/UI/Client/mis_reservas.js
 * Versión con diagnóstico de rutas para imágenes.
 */

import { UserController } from '../../Controllers/UserController.js';
import { ReservationRepository } from '../../Repositories/ReservationRepository.js';

const userController = new UserController();
const reservationRepository = new ReservationRepository();

async function initMisReservas() {
    const user = userController.getCurrentUser();
    const container = document.getElementById('reservas-container');
    const userNameDisplay = document.getElementById('user-name-display');
    const btnLogout = document.getElementById('logout-btn');
    
    if (!user) {
        window.location.href = 'login.html';
        return;
    }

    if (userNameDisplay) userNameDisplay.textContent = user.nombre;
    if (btnLogout) btnLogout.onclick = () => userController.logout();
    if (!container) return;

    try {
        const reservas = await reservationRepository.getByUserId(user.id);
        container.innerHTML = ''; 
        container.className = "grid grid-cols-1 gap-6 max-w-3xl mx-auto px-4";

        if (Array.isArray(reservas) && reservas.length > 0) {
            reservas.forEach(res => {
                const card = document.createElement('div');
                card.className = "bg-white p-4 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-md transition-all flex items-center gap-6 group animate-up";

                // --- BLOQUE IMAGEN ---
                const imgContainer = document.createElement('div');
                imgContainer.className = "w-32 h-24 sm:w-40 sm:h-28 flex-shrink-0 overflow-hidden rounded-[1.5rem] bg-slate-50";
                
                const img = document.createElement('img');
                img.className = "w-full h-full object-cover group-hover:scale-110 transition-transform duration-700";
                
                /**
                 * REVISIÓN DE RUTA: 
                 * Si tu XAMPP carga desde http://localhost/AutoZenWeb/AutoZenWeb/...
                 * la ruta debe empezar por /AutoZenWeb/AutoZenWeb/
                 */
                const baseImgPath = '/AutoZenWeb/AutoZenWeb/public/vehicles_images/';
                const nombreArchivo = res.imagenRuta || res.Imagen || 'car.png';
                
                // Forzamos la ruta absoluta
                img.src = baseImgPath + nombreArchivo;
                
                // DIAGNÓSTICO: Esto aparecerá en tu consola (F12)
                console.log(`Intentando cargar imagen: ${img.src}`);

                img.onerror = () => { 
                    console.error(`ERROR 404: No existe el archivo en ${img.src}`);
                    img.src = baseImgPath + 'car.png'; 
                };
                
                imgContainer.appendChild(img);

                // --- BLOQUE INFO ---
                const infoContainer = document.createElement('div');
                infoContainer.className = "flex-grow";
                const title = document.createElement('h3');
                title.className = "font-black text-xl text-slate-900";
                title.textContent = res.MarcaModelo;
                const dates = document.createElement('p');
                dates.className = "text-sm text-slate-400 font-bold mt-1";
                dates.innerHTML = `<i class="ri-calendar-line"></i> Del ${res.FechaInicio} al ${res.FechaFin}`;
                infoContainer.append(title, dates);

                // --- BLOQUE BOTÓN ---
                const btnContainer = document.createElement('div');
                const btn = document.createElement('button');
                btn.className = "btn-ver-detalle";
                btn.textContent = "Ver Detalle";
                btn.onclick = () => {
                    sessionStorage.setItem('reservaProvisional', JSON.stringify({...res, VehiculoNombre: res.MarcaModelo}));
                    sessionStorage.setItem('modoConsulta', 'true');
                    window.location.href = 'justificante.html';
                };
                btnContainer.appendChild(btn);

                card.append(imgContainer, infoContainer, btnContainer);
                container.appendChild(card);
            });
        }
    } catch (error) {
        console.error("Error:", error);
    }
}
document.addEventListener('DOMContentLoaded', initMisReservas);