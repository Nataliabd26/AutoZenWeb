/**
 * src/Infrastructure/UI/Client/mis_reservas.js
 * Orquestador lógico de la vista de reservas del usuario.
 */

import { UserController } from '../../Controllers/UserController.js';
import { ReservationRepository } from '../../Repositories/ReservationRepository.js';

const userController = new UserController();
const reservationRepository = new ReservationRepository();

/**
 * CONFIGURACIÓN DE RUTA ABSOLUTA (Sincronizado con index.js)
 * Esto evita errores de niveles de carpetas en XAMPP.
 */
const BASE_IMG_URL = window.location.origin + "/AutoZenWeb/AutoZenWeb/public/vehicles_images/";

async function initMisReservas() {
    // 1. GESTIÓN DE SESIÓN Y ELEMENTOS BASE
    const user = userController.getCurrentUser();
    const container = document.getElementById('reservas-container');
    const userNameDisplay = document.getElementById('user-name-display');
    const btnLogout = document.getElementById('logout-btn');
    
    if (!user) {
        window.location.href = 'login.html';
        return;
    }

    // Actualizar UI del Navbar
    if (userNameDisplay) userNameDisplay.textContent = user.nombre;
    if (btnLogout) btnLogout.onclick = () => userController.logout();

    if (!container) return;

    try {
        // 2. OBTENCIÓN DE DATOS
        const reservas = await reservationRepository.getByUserId(user.id);
        
        // Limpiamos el loader inicial
        container.innerHTML = ''; 

        if (Array.isArray(reservas) && reservas.length > 0) {
            reservas.forEach(res => {
                // 3. RENDERIZADO DINÁMICO DE TARJETAS
                const card = document.createElement('div');
                card.className = "bg-white p-4 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-md transition-all flex items-center gap-6 group animate-up";

                // Bloque de Imagen
                const imgContainer = document.createElement('div');
                imgContainer.className = "w-32 h-24 sm:w-40 sm:h-28 flex-shrink-0 overflow-hidden rounded-[1.5rem] bg-slate-50 flex items-center justify-center";
                
                const img = document.createElement('img');
                img.className = "w-full h-full object-cover group-hover:scale-110 transition-transform duration-700";
                
                /**
                 * ASIGNACIÓN DE IMAGEN CON RUTA ABSOLUTA
                 * Extraemos solo el nombre del archivo (ej: 'ford_mondeo.jpg')
                 */
                const nombreEnBD = res.imagenRuta || res.Imagen || 'car.png';
                const fileName = nombreEnBD.split(/[\\/]/).pop();
                
                img.src = BASE_IMG_URL + fileName;
                img.alt = res.MarcaModelo || "Vehículo AutoZen";

                // Fallback si la imagen no existe en el servidor
                img.onerror = function() {
                    if (!this.src.includes('logo.png')) {
                        this.src = '../assets/img/logo.png';
                        this.classList.remove('object-cover');
                        this.classList.add('object-contain', 'p-4', 'opacity-30');
                    }
                };
                
                imgContainer.appendChild(img);

                // Bloque de Información
                const infoContainer = document.createElement('div');
                infoContainer.className = "flex-grow";

                const title = document.createElement('h3');
                title.className = "font-black text-xl text-slate-900 group-hover:text-marine transition-colors";
                
                // Priorizamos el nombre completo si el JOIN lo trae, si no lo montamos
                title.textContent = res.MarcaModelo || `${res.Marca} ${res.Modelo}`;

                const dates = document.createElement('p');
                dates.className = "text-sm text-slate-400 font-bold mt-1";
                dates.innerHTML = `<i class="ri-calendar-line"></i> Del ${res.FechaInicio} al ${res.FechaFin}`;

                infoContainer.append(title, dates);

                // Bloque de Botón Detalle
                const btnContainer = document.createElement('div');
                const btn = document.createElement('button');
                btn.className = "btn-ver-detalle"; 
                btn.textContent = "Ver Detalle";
                
                btn.addEventListener('click', () => {
                    // Guardamos el objeto reserva para el justificante
                    sessionStorage.setItem('reservaProvisional', JSON.stringify({
                        ...res,
                        VehiculoNombre: res.MarcaModelo || `${res.Marca} ${res.Modelo}`,
                        ImporteTotal: res.ImporteTotal || res.precio_total || 0
                    }));
                    sessionStorage.setItem('modoConsulta', 'true');
                    window.location.href = 'justificante.html';
                });

                btnContainer.appendChild(btn);

                // Ensamblaje
                card.append(imgContainer, infoContainer, btnContainer);
                container.appendChild(card);
            });
        } else {
            // 4. ESTADO VACÍO
            const emptyState = document.createElement('div');
            emptyState.className = "text-center py-20 animate-up";
            
            const emptyIcon = document.createElement('div');
            emptyIcon.className = "w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6";
            emptyIcon.innerHTML = `<i class="ri-calendar-close-line text-5xl text-slate-200"></i>`;
            
            const emptyText = document.createElement('p');
            emptyText.className = "text-slate-400 font-bold text-lg";
            emptyText.textContent = "Aún no tienes ninguna reserva programada.";
            
            const btnExplore = document.createElement('a');
            btnExplore.href = "index.html";
            btnExplore.className = "text-marine font-black underline mt-4 inline-block hover:text-blue-600 transition-colors";
            btnExplore.textContent = "Explorar catálogo";

            emptyState.append(emptyIcon, emptyText, btnExplore);
            container.appendChild(emptyState);
        }
    } catch (error) {
        console.error("Fallo en la carga de reservas:", error);
        if (container) {
            container.innerHTML = `
                <div class="text-center py-20">
                    <i class="ri-error-warning-line text-4xl text-red-400 mb-4"></i>
                    <p class="text-slate-500 font-bold">No pudimos conectar con tus reservas.</p>
                    <button onclick="location.reload()" class="mt-4 text-sm font-black text-marine underline uppercase tracking-widest">Reintentar</button>
                </div>
            `;
        }
    }
}

document.addEventListener('DOMContentLoaded', initMisReservas);