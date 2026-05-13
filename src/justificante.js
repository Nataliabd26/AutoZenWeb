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
 * 1. RENDERIZADO DE LOS DATOS
 * Se ajusta el diseño de las filas para que luzcan perfectas sobre el nuevo fondo blanco.
 */
if (reserva && container) {
    container.innerHTML = ''; 

    const crearFila = (label, value, isPrimary = false) => {
        const div = document.createElement('div');
        div.className = "flex justify-between items-center py-2"; // Un poco más de aire
        div.innerHTML = `
            <span class="text-[10px] font-black uppercase tracking-[0.1em] text-slate-400">${label}</span>
            <span class="${isPrimary ? 'font-black text-slate-900' : 'font-bold text-slate-700'} text-sm">${value}</span>
        `;
        return div;
    };

    container.appendChild(crearFila("Vehículo", reserva.VehiculoNombre || reserva.MarcaModelo, true));
    container.appendChild(crearFila("Recogida", reserva.FechaInicio));
    container.appendChild(crearFila("Devolución", reserva.FechaFin));
    
    const metodoLabel = reserva.MetodoPago === 'BIZUM' ? '📱 Bizum' : '💳 Tarjeta de Crédito';
    container.appendChild(crearFila("Pago", metodoLabel));

    const total = document.createElement('div');
    total.className = "mt-6 pt-6 border-t border-slate-100 flex justify-between items-end";
    total.innerHTML = `
        <span class="text-[10px] font-black uppercase tracking-widest text-slate-400">Importe Total</span>
        <span class="text-4xl font-black text-slate-900">${reserva.ImporteTotal}€</span>
    `;
    container.appendChild(total);
}

/**
 * 2. CONTROL DE INTERFAZ (ESTADOS DEL BADGE)
 * Mantiene la clase .badge-lila-zen que definimos en el CSS.
 */
if (badge) {
    if (esEdicion) {
        btnFinalizar.textContent = "Guardar Cambios";
        badge.textContent = "Editando";
        badge.className = "badge-lila-zen text-[10px] font-black px-3 py-1.5 rounded-lg uppercase tracking-widest";
    } else if (esModoConsulta) {
        if (btnFinalizar) btnFinalizar.classList.add('hidden');
        badge.textContent = "Confirmada";
        badge.className = "bg-green-100 text-green-700 text-[10px] font-black px-3 py-1.5 rounded-lg uppercase tracking-widest";
    } else {
        if (btnFinalizar) btnFinalizar.textContent = "Confirmar Reserva";
        badge.textContent = "Provisional";
        badge.className = "badge-lila-zen text-[10px] font-black px-3 py-1.5 rounded-lg uppercase tracking-widest";
    }
}

/**
 * 3. GESTIÓN DE ACCIONES (ELIMINAR / EDITAR / FINALIZAR)
 */

// Abrir/Cerrar Modal de cancelación
if (btnAbrirModal) btnAbrirModal.onclick = () => modal.classList.remove('hidden');
if (btnCerrarModal) btnCerrarModal.onclick = () => modal.classList.add('hidden');

// CANCELAR RESERVA DEFINITIVAMENTE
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

// VOLVER A EDITAR (Vuelve al formulario de reservas.html)
if (btnEditar) {
    btnEditar.onclick = () => {
        sessionStorage.setItem('editandoReserva', 'true');
        window.location.href = 'reservas.html'; 
    };
}

// FINALIZAR (CREAR NUEVA O ACTUALIZAR EXISTENTE)
if (btnFinalizar) {
    // Usamos .onclick para asegurar que sobreescribimos cualquier listener previo
    btnFinalizar.onclick = async (e) => {
        e.preventDefault();
        
        try {
            if (esEdicion) {
                // Actualizar reserva existente
                const result = await reservationRepo.updateReservation(reserva);
                if (result.success) {
                    sessionStorage.setItem('mensajeExito', '¡Cambios guardados!');
                    limpiarYSalir('mis_reservas.html');
                }
            } else {
                // Crear nueva reserva (confirmación inicial)
                const result = await controller.makeReservation(reserva);
                if (result && result.success) {
                    sessionStorage.setItem('reservaExito', 'true');
                    limpiarYSalir('index.html');
                }
            }
        } catch (error) {
            console.error("Fallo crítico en la operación:", error);
            alert("No se pudo procesar la solicitud. Inténtalo de nuevo.");
        }
    };
}

/**
 * Limpia el estado de la sesión relacionado con la reserva actual y redirige
 */
function limpiarYSalir(url) {
    sessionStorage.removeItem('reservaProvisional');
    sessionStorage.removeItem('modoConsulta');
    sessionStorage.removeItem('editandoReserva');
    sessionStorage.removeItem('selectedVehicleId');
    window.location.href = url;
}

// Cerrar modal al hacer clic fuera de él
window.onclick = (e) => { 
    if (e.target == modal) modal.classList.add('hidden'); 
};