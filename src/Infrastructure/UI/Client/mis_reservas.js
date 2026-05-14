/**
 * src/Infrastructure/UI/Client/mis_reservas.js
 * Gestiona la visualización vertical de las reservas.
 * Ajustado para consumir 'ImagenUrl' generado por el backend PHP y rutas absolutas en XAMPP.
 */

import { UserController } from '../../Controllers/UserController.js';
import { ReservationRepository } from '../../Repositories/ReservationRepository.js';

const userController = new UserController();
const reservationRepository = new ReservationRepository();

async function initMisReservas() {
    const user = userController.getCurrentUser();
    const container = document.getElementById('reservas-container');
    
    // Protección de ruta: si no hay usuario, al login
    if (!user) {
        window.location.href = 'login.html';
        return;
    }

    if (!container) return;

    try {
        // Obtenemos las reservas del repositorio (que ya usa la ruta absoluta de la API)
        const reservas = await reservationRepository.getByUserId(user.id);
        
        // DEBUG para verificar la llegada de 'ImagenUrl' desde el backend corregido
        console.log("AutoZen Debug - Reservas recibidas:", reservas);

        container.innerHTML = ''; 
        container.className = "grid grid-cols-1 gap-6 max-w-3xl mx-auto px-4";

        if (Array.isArray(reservas) && reservas.length > 0) {
            reservas.forEach(res => {
                const card = document.createElement('div');
                card.className = "bg-white p-4 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-md transition-all flex items-center gap-6 group animate-up";

                // --- BLOQUE 1: IMAGEN ---
                const imgContainer = document.createElement('div');
                imgContainer.className = "w-32 h-24 sm:w-40 sm:h-28 flex-shrink-0 overflow-hidden rounded-[1.5rem] bg-slate-50";
                
                const img = document.createElement('img');
                img.className = "w-full h-full object-cover group-hover:scale-110 transition-transform duration-700";
                
                // Definimos la ruta de imagen por defecto (absoluta para evitar 404)
                const defaultImg = '/AutoZenWeb/AutoZenWeb/public/vehicles_images/car.png';

                /**
                 * Prioridad de imagen:
                 * 1. ImagenUrl (URL completa cocinada por el PHP)
                 * 2. imagenRuta (fallback por si falla la anterior)
                 * 3. defaultImg (imagen genérica de AutoZen)
                 */
                img.src = res.ImagenUrl || res.imagenRuta || defaultImg;
                img.alt = res.MarcaModelo || "Vehículo AutoZen";

                // Gestión de error de carga de imagen física
                img.onerror = () => { 
                    console.warn(`No se pudo cargar la imagen para la reserva ${res.ID}, usando default.`);
                    img.src = defaultImg; 
                };
                
                imgContainer.appendChild(img);

                // --- BLOQUE 2: INFORMACIÓN ---
                const infoContainer = document.createElement('div');
                infoContainer.className = "flex-grow";

                const title = document.createElement('h3');
                title.className = "font-black text-xl text-slate-900 group-hover:text-marine transition-colors";
                title.textContent = res.MarcaModelo;

                const dates = document.createElement('p');
                dates.className = "text-sm text-slate-400 font-bold mt-1";
                // Formateamos ligeramente el texto de fechas
                dates.innerHTML = `<i class="ri-calendar-line"></i> Del ${res.FechaInicio} al ${res.FechaFin}`;

                infoContainer.append(title, dates);

                // --- BLOQUE 3: BOTÓN DETALLE ---
                const btnContainer = document.createElement('div');
                const btn = document.createElement('button');
                
                /**
                 * Usamos la clase 'btn-ver-detalle' definida en mis_reservas.css 
                 * para aplicar el estilo Lila Zen con texto oscuro.
                 */
                btn.className = "btn-ver-detalle";
                btn.textContent = "Ver Detalle";
                
                btn.addEventListener('click', () => {
                    // Guardamos en sessionStorage para que el justificante.html lo lea
                    sessionStorage.setItem('reservaProvisional', JSON.stringify({
                        ...res,
                        VehiculoNombre: res.MarcaModelo
                    }));
                    sessionStorage.setItem('modoConsulta', 'true');
                    window.location.href = 'justificante.html';
                });

                btnContainer.appendChild(btn);

                // Ensamblaje de la tarjeta
                card.append(imgContainer, infoContainer, btnContainer);
                container.appendChild(card);
            });
        } else {
            // Estado vacío elegante
            container.innerHTML = `
                <div class="text-center py-20">
                    <i class="ri-calendar-close-line text-6xl text-slate-200 mb-4 block"></i>
                    <p class="text-slate-400 font-bold">Aún no tienes ninguna reserva programada.</p>
                    <a href="index.html" class="text-marine font-black underline mt-2 inline-block">Explorar catálogo</a>
                </div>`;
        }
    } catch (error) {
        console.error("Error crítico al cargar reservas:", error);
        container.innerHTML = '<p class="text-center py-20 text-red-400 font-bold">Error al conectar con el servidor.</p>';
    }
}

// Inicialización cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', initMisReservas);