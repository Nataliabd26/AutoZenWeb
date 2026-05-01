/**
 * src/mis_reservas.js
 */
import { UserController } from './Infrastructure/Controllers/UserController.js';
const userController = new UserController();

async function initMisReservas() {
    const user = userController.getCurrentUser();
    if (!user) {
        window.location.href = 'login.html';
        return;
    }

    const formData = new FormData();
    formData.append('UsuarioID', user.id);

    try {
        const response = await fetch('api/routes/reservas/getUserReservations.php', {
            method: 'POST',
            body: formData
        });

        const reservas = await response.json();
        const container = document.getElementById('reservas-container');
        
        if (!container) return;

        if (Array.isArray(reservas) && reservas.length > 0) {
            container.innerHTML = ''; 
            
            reservas.forEach(res => {
                const card = document.createElement('div');
                card.className = "bg-white p-6 rounded-2xl border shadow-sm";

                const title = document.createElement('h3');
                title.className = "font-bold text-lg";
                title.textContent = res.MarcaModelo;

                const dates = document.createElement('p');
                dates.className = "text-sm text-slate-500";
                dates.textContent = `${res.FechaInicio} al ${res.FechaFin}`;

                const btn = document.createElement('button');
                btn.className = "mt-4 bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-bold";
                btn.textContent = "Ver Justificante";
                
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
            container.innerHTML = '<p class="text-slate-400">No tienes reservas activas.</p>';
        }
    } catch (error) {
        console.error("Error al cargar reservas:", error);
    }
}

document.addEventListener('DOMContentLoaded', initMisReservas);