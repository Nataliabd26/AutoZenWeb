/**
 * * Gestiona la visualización de las reservas del usuario.
 * 1. Verifica la autenticación del usuario.
 * 2. Utiliza ReservationRepository para obtener los datos desde el servidor.
 * 3. Renderiza las tarjetas de reserva y gestiona la navegación al justificante.
 */

import { UserController } from './Infrastructure/Controllers/UserController.js';
import { ReservationRepository } from './Infrastructure/Repositories/ReservationRepository.js';

const userController = new UserController();
const reservationRepository = new ReservationRepository();

async function initMisReservas() {
    const user = userController.getCurrentUser();
    const container = document.getElementById('reservas-container');
    
    // 1. Protección: Si no hay usuario logueado, redirigimos al login
    if (!user) {
        window.location.href = 'login.html';
        return;
    }

    if (!container) return;

    try {
        // 2. Obtenemos las reservas mediante el Repositorio (Arquitectura limpia)
        // El repositorio ya gestiona el envío en formato JSON correctamente.
        const reservas = await reservationRepository.getByUserId(user.id);
        container.innerHTML = ''; // Limpiamos el contenedor antes de renderizar

        // 3. Renderizado de tarjetas de reserva
        if (Array.isArray(reservas) && reservas.length > 0) {
            reservas.forEach(res => {
                const card = document.createElement('div');
                card.className = "bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow";

                const title = document.createElement('h3');
                title.className = "font-black text-lg text-slate-900";
                title.textContent = res.MarcaModelo;

                const dates = document.createElement('p');
                dates.className = "text-sm text-slate-500 font-medium mb-4";
                dates.textContent = `${res.FechaInicio} al ${res.FechaFin}`;

                const btn = document.createElement('button');
                btn.className = "w-full bg-[#0f172a] text-white px-4 py-3 rounded-xl text-sm font-bold hover:bg-blue-600 transition-all";
                btn.textContent = "Ver Justificante";
                
                // Al hacer clic, guardamos el estado de consulta para justificante.js
                btn.addEventListener('click', () => {
                    sessionStorage.setItem('reservaProvisional', JSON.stringify({
                        VehiculoNombre: res.MarcaModelo,
                        FechaInicio: res.FechaInicio,
                        FechaFin: res.FechaFin,
                        MetodoPago: res.MetodoPago,
                        ImporteTotal: res.ImporteTotal,
                        Dias: 'Consultar'
                    }));
                    sessionStorage.setItem('modoConsulta', 'true');
                    window.location.href = 'justificante.html';
                });

                card.appendChild(title);
                card.appendChild(dates);
                card.appendChild(btn);
                container.appendChild(card);
            });
        } else {
            // Caso sin reservas
            container.innerHTML = `
                <div class="col-span-full text-center py-10">
                    <p class="text-slate-400 font-medium">No tienes ninguna reserva activa en este momento.</p>
                </div>
            `;
        }
    } catch (error) {
        console.error("Error al cargar reservas:", error);
        container.innerHTML = '<p class="text-red-500 font-bold text-center">Error al conectar con el servidor de reservas.</p>';
    }
}

document.addEventListener('DOMContentLoaded', initMisReservas);