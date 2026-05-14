/**
 * src/Infrastructure/UI/Client/mis_reservas.js
 * Orquestador lógico de la vista de reservas del usuario.
 * Gestiona: Carga de datos, Renderizado dinámico, Rutas de imágenes y Sesión.
 */

import { UserController } from '../../Controllers/UserController.js';
import { ReservationRepository } from '../../Repositories/ReservationRepository.js';

const userController = new UserController();
const reservationRepository = new ReservationRepository();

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
        
        // Limpiamos el loader inicial de la vista
        container.innerHTML = ''; 

        if (Array.isArray(reservas) && reservas.length > 0) {
            reservas.forEach(res => {
                // 3. RENDERIZADO DINÁMICO DE TARJETAS
                const card = document.createElement('div');
                card.className = "bg-white p-4 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-md transition-all flex items-center gap-6 group animate-up";

                // Bloque de Imagen
                const imgContainer = document.createElement('div');
                imgContainer.className = "w-32 h-24 sm:w-40 sm:h-28 flex-shrink-0 overflow-hidden rounded-[1.5rem] bg-slate-50";
                
                const img = document.createElement('img');
                img.className = "w-full h-full object-cover group-hover:scale-110 transition-transform duration-700";
                
                // Configuración de rutas absolutas para evitar errores 404 en XAMPP
                const baseImgPath = '/AutoZenWeb/AutoZenWeb/public/vehicles_images/';
                const defaultImg = baseImgPath + 'car.png';

                // Asignación de fuente de imagen con fallback
                const nombreArchivo = res.imagenRuta || res.Imagen || 'car.png';
                img.src = baseImgPath + nombreArchivo;
                img.alt = res.MarcaModelo || "Vehículo AutoZen";

                img.onerror = () => { 
                    if (img.src !== window.location.origin + defaultImg) {
                        img.src = defaultImg; 
                    }
                };
                
                imgContainer.appendChild(img);

                // Bloque de Información
                const infoContainer = document.createElement('div');
                infoContainer.className = "flex-grow";

                const title = document.createElement('h3');
                title.className = "font-black text-xl text-slate-900 group-hover:text-marine transition-colors";
                title.textContent = res.MarcaModelo;

                const dates = document.createElement('p');
                dates.className = "text-sm text-slate-400 font-bold mt-1";
                dates.innerHTML = `<i class="ri-calendar-line"></i> Del ${res.FechaInicio} al ${res.FechaFin}`;

                infoContainer.append(title, dates);

                // Bloque de Botón Detalle
                const btnContainer = document.createElement('div');
                const btn = document.createElement('button');
                btn.className = "btn-ver-detalle"; // Clase definida en mis_reservas.css
                btn.textContent = "Ver Detalle";
                
                btn.addEventListener('click', () => {
                    // Preparamos el estado para el justificante
                    sessionStorage.setItem('reservaProvisional', JSON.stringify({
                        ...res,
                        VehiculoNombre: res.MarcaModelo,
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
            // 4. ESTADO VACÍO (Generado mediante DOM)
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
            btnExplore.className = "text-marine font-black underline mt-4 inline-block";
            btnExplore.textContent = "Explorar catálogo";

            emptyState.append(emptyIcon, emptyText, btnExplore);
            container.appendChild(emptyState);
        }
    } catch (error) {
        console.error("Fallo en la carga de reservas:", error);
        container.innerHTML = '<p class="text-center py-20 text-red-400 font-bold">Error de conexión con el servidor.</p>';
    }
}

// Inicialización
document.addEventListener('DOMContentLoaded', initMisReservas);