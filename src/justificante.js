/**
 * src/justificante.js
 * Gestiona la visualización, edición y persistencia final de las reservas.
 */

import { VehiclesController } from './Infrastructure/Controllers/VehiclesController.js';
import { ReservationRepository } from './Infrastructure/Repositories/ReservationRepository.js';

const controller = new VehiclesController();
const reservationRepo = new ReservationRepository();

const container = document.getElementById('datos-reserva');
const reserva = JSON.parse(sessionStorage.getItem('reservaProvisional'));
const esModoConsulta = sessionStorage.getItem('modoConsulta') === 'true';
const esEdicion = sessionStorage.getItem('editandoReserva') === 'true';

// Botones
const btnEditar = document.getElementById('btn-editar');
const btnAbrirModal = document.getElementById('btn-cancelar-reserva');
const btnFinalizar = document.getElementById('btn-finalizar');
const badge = document.getElementById('status-badge');

// Modal
const modal = document.getElementById('modal-cancelar');
const btnConfirmarCancelar = document.getElementById('confirmar-cancelar');
const btnCerrarModal = document.getElementById('cerrar-modal');

/**
 * 1. RENDERIZADO DE LOS DATOS CON MÉTODO DE PAGO
 */
if (reserva && container) {
    container.innerHTML = ''; 

    const crearFila = (label, value, isPrimary = false) => {
        const div = document.createElement('div');
        div.className = "flex justify-between items-center py-1";
        div.innerHTML = `
            <span class="text-xs font-black uppercase tracking-widest text-slate-400">${label}</span>
            <span class="${isPrimary ? 'font-black text-slate-900' : 'font-bold text-slate-700'} text-sm">${value}</span>
        `;
        return div;
    };

    container.appendChild(crearFila("Vehículo", reserva.VehiculoNombre || reserva.MarcaModelo, true));
    container.appendChild(crearFila("Recogida", reserva.FechaInicio));
    container.appendChild(crearFila("Devolución", reserva.FechaFin));
    
    // Mostramos el método de pago que viene de la reserva (Tarjeta o Bizum)
    const metodoLabel = reserva.MetodoPago === 'BIZUM' ? '📱 Bizum' : '💳 Tarjeta de Crédito';
    container.appendChild(crearFila("Pago", metodoLabel));

    const total = document.createElement('div');
    total.className = "mt-6 pt-6 border-t border-slate-100 flex justify-between items-end";
    total.innerHTML = `
        <span class="text-xs font-black uppercase tracking-widest text-blue-600">Importe Total</span>
        <span class="text-3xl font-black text-blue-600">${reserva.ImporteTotal}€</span>
    `;
    container.appendChild(total);
}

/**
 * 2. CONTROL DE INTERFAZ SEGÚN FLUJO
 */
if (btnFinalizar) {
    if (esEdicion) {
        btnFinalizar.textContent = "Guardar Cambios";
        badge.textContent = "Editando";
        badge.className = "bg-orange-100 text-orange-600 text-[10px] font-black px-2 py-1 rounded-md uppercase";
    } else if (esModoConsulta) {
        // Si solo estamos consultando una reserva ya hecha desde "Mis Reservas"
        btnFinalizar.classList.add('hidden');
        badge.textContent = "Confirmada";
        badge.className = "bg-green-100 text-green-700 text-[10px] font-black px-2 py-1 rounded-md uppercase";
    } else {
        btnFinalizar.textContent = "Confirmar Reserva";
    }
}

/**
 * 3. GESTIÓN DE ACCIONES (ELIMINAR / EDITAR / FINALIZAR)
 */

// Abrir/Cerrar Modal
if (btnAbrirModal) btnAbrirModal.onclick = () => modal.classList.remove('hidden');
if (btnCerrarModal) btnCerrarModal.onclick = () => modal.classList.add('hidden');

// CANCELAR RESERVA
if (btnConfirmarCancelar) {
    btnConfirmarCancelar.onclick = async () => {
        const idParaBorrar = reserva.ID || reserva.id;
        if (!idParaBorrar) return alert("Error: ID no encontrado.");

        const result = await reservationRepo.deleteReservation(idParaBorrar);
        if (result.success) {
            sessionStorage.setItem('mensajeExito', 'Reserva anulada correctamente');
            limpiarYSalir('mis_reservas.html');
        }
    };
}

// EDITAR RESERVA (Vuelve al formulario)
if (btnEditar) {
    btnEditar.onclick = () => {
        sessionStorage.setItem('editandoReserva', 'true');
        window.location.href = 'reservas.html'; 
    };
}

// FINALIZAR (CREAR O ACTUALIZAR)
if (btnFinalizar) {
    btnFinalizar.addEventListener('click', async () => {
        try {
            if (esEdicion) {
                const result = await reservationRepo.updateReservation(reserva);
                if (result.success) {
                    sessionStorage.setItem('mensajeExito', '¡Cambios guardados!');
                    limpiarYSalir('mis_reservas.html');
                }
            } else {
                const result = await controller.makeReservation(reserva);
                if (result && result.success) {
                    sessionStorage.setItem('reservaExito', 'true');
                    limpiarYSalir('index.html');
                }
            }
        } catch (error) {
            console.error("Fallo en la operación:", error);
        }
    });
}

function limpiarYSalir(url) {
    sessionStorage.removeItem('reservaProvisional');
    sessionStorage.removeItem('modoConsulta');
    sessionStorage.removeItem('editandoReserva');
    sessionStorage.removeItem('selectedVehicleId');
    window.location.href = url;
}

window.onclick = (e) => { if (e.target == modal) modal.classList.add('hidden'); };