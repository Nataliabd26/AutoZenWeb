/**
 * src/justificante.js
 * Gestiona la visualización, edición y cancelación de las reservas.
 * * Lógica de control:
 * - Detecta si se está creando, consultando o editando una reserva.
 * - Conecta con el Repositorio para ejecutar DELETE o UPDATE según la acción del usuario.
 */

import { VehiclesController } from './Infrastructure/Controllers/VehiclesController.js';
import { ReservationRepository } from './Infrastructure/Repositories/ReservationRepository.js';

// Instanciamos los controladores y repositorios necesarios
const controller = new VehiclesController();
const reservationRepo = new ReservationRepository();

// Referencias al DOM (Contenedores y Estados)
const container = document.getElementById('datos-reserva');
const reserva = JSON.parse(sessionStorage.getItem('reservaProvisional'));
const esModoConsulta = sessionStorage.getItem('modoConsulta') === 'true';
const esEdicion = sessionStorage.getItem('editandoReserva') === 'true';

// Referencias a los Botones de Acción
const btnEditar = document.getElementById('btn-editar');
const btnAbrirModal = document.getElementById('btn-cancelar-reserva');
const btnFinalizar = document.getElementById('btn-finalizar'); // Botón de confirmación principal

// Referencias al Modal de Cancelación
const modal = document.getElementById('modal-cancelar');
const btnConfirmarCancelar = document.getElementById('confirmar-cancelar');
const btnCerrarModal = document.getElementById('cerrar-modal');

/**
 * RENDERIZADO DE DATOS
 */
if (reserva && container) {
    container.innerHTML = ''; 

    const crearParrafo = (label, value) => {
        const p = document.createElement('p');
        const b = document.createElement('b');
        b.className = "text-slate-900";
        b.textContent = `${label}: `;
        p.appendChild(b);
        p.appendChild(document.createTextNode(value));
        return p;
    };

    container.appendChild(crearParrafo("Vehículo", reserva.VehiculoNombre || reserva.MarcaModelo));
    container.appendChild(crearParrafo("Fecha Inicio", reserva.FechaInicio));
    container.appendChild(crearParrafo("Fecha Fin", reserva.FechaFin));
    container.appendChild(crearParrafo("Método de Pago", reserva.MetodoPago));

    const total = document.createElement('p');
    total.className = "text-2xl font-black text-blue-600 mt-6 pt-4 border-t border-slate-100";
    total.textContent = `Total: ${reserva.ImporteTotal}€`;
    container.appendChild(total);
}

/**
 * CONTROL DE INTERFAZ (BOTONES)
 * Si Natalia acaba de modificar sus fechas, el botón debe decir "Confirmar Cambios".
 */
if (btnFinalizar) {
    if (esEdicion) {
        btnFinalizar.textContent = "Confirmar Cambios";
        btnFinalizar.classList.remove('hidden');
    } else if (esModoConsulta) {
        btnFinalizar.classList.add('hidden'); // En modo lectura ocultamos el botón de confirmar
    }
}

/**
 * GESTIÓN DEL MODAL DE CANCELACIÓN
 */
if (btnAbrirModal) btnAbrirModal.onclick = () => modal.classList.remove('hidden');
if (btnCerrarModal) btnCerrarModal.onclick = () => modal.classList.add('hidden');

/**
 * ACCIÓN: CANCELAR (BORRAR) RESERVA
 */
if (btnConfirmarCancelar) {
    btnConfirmarCancelar.onclick = async () => {
        try {
            const idParaBorrar = reserva.ID || reserva.id;
            if (!idParaBorrar) return alert("Error: ID no encontrado.");

            const result = await reservationRepo.deleteReservation(idParaBorrar);
            if (result.success) {
                sessionStorage.setItem('mensajeExito', 'Reserva eliminada correctamente');
                limpiarSesion();
                window.location.href = 'mis_reservas.html';
            } else {
                alert("Error: " + result.error);
            }
        } catch (error) {
            console.error("Error al borrar:", error);
        }
    };
}

/**
 * ACCIÓN: EDITAR RESERVA
 */
if (btnEditar) {
    btnEditar.onclick = () => {
        sessionStorage.setItem('editandoReserva', 'true');
        window.location.href = 'reservas.html'; 
    };
}

/**
 * ACCIÓN: FINALIZAR (CREAR O ACTUALIZAR)
 * Aquí es donde decidimos si llamamos a makeReservation (nuevo) o updateReservation (editar)
 */
if (btnFinalizar) {
    btnFinalizar.addEventListener('click', async () => {
        try {
            if (esEdicion) {
                // FLUJO DE ACTUALIZACIÓN
                const result = await reservationRepo.updateReservation(reserva);
                if (result.success) {
                    sessionStorage.setItem('mensajeExito', 'Reserva actualizada con éxito');
                    limpiarSesion();
                    window.location.href = 'mis_reservas.html';
                } else {
                    alert("Error al actualizar: " + (result.error || result.message));
                }
            } else {
                // FLUJO DE NUEVA RESERVA
                const result = await controller.makeReservation(reserva);
                if (result && result.success) {
                    sessionStorage.setItem('reservaExito', 'true');
                    limpiarSesion();
                    window.location.href = 'index.html';
                }
            }
        } catch (error) {
            console.error("Error en la operación final:", error);
            alert("Ocurrió un error al procesar la solicitud.");
        }
    });
}

/**
 * LIMPIEZA DE SESIÓN
 */
function limpiarSesion() {
    sessionStorage.removeItem('reservaProvisional');
    sessionStorage.removeItem('modoConsulta');
    sessionStorage.removeItem('editandoReserva');
    sessionStorage.removeItem('selectedVehicleId');
}

// Cerrar modal al hacer clic fuera
window.onclick = (event) => {
    if (event.target == modal) modal.classList.add('hidden');
};