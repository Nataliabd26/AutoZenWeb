/**
 * * Gestiona la visualización del justificante de reserva.
 * 1. Lee los datos desde sessionStorage (se usa tanto para crear como para consultar).
 * 2. Si es modo consulta (procedente de mis_reservas.js), oculta el botón de confirmación.
 * 3. Finaliza la reserva enviándola al servidor solo si es una reserva nueva.
 */

import { VehiclesController } from './Infrastructure/Controllers/VehiclesController.js';

const controller = new VehiclesController();
const container = document.getElementById('datos-reserva');
const btnFinalizar = document.getElementById('btn-finalizar');
const btnCancelar = document.getElementById('btn-cancelar');

// Recuperamos datos y estado de consulta
const reserva = JSON.parse(sessionStorage.getItem('reservaProvisional'));
const esModoConsulta = sessionStorage.getItem('modoConsulta') === 'true';

/**
 * RENDERIZADO DE DATOS
 * Creamos elementos DOM puros para evitar riesgos de seguridad y mantener limpieza.
 */
if (reserva && container) {
    container.innerHTML = ''; // Limpiamos el contenedor antes de renderizar

    const crearParrafo = (label, value) => {
        const p = document.createElement('p');
        const b = document.createElement('b');
        b.textContent = `${label}: `;
        p.appendChild(b);
        p.appendChild(document.createTextNode(value));
        return p;
    };

    container.appendChild(crearParrafo("Vehículo", reserva.VehiculoNombre));
    container.appendChild(crearParrafo("Fecha Inicio", reserva.FechaInicio));
    container.appendChild(crearParrafo("Fecha Fin", reserva.FechaFin));
    container.appendChild(crearParrafo("Método de Pago", reserva.MetodoPago));

    const total = document.createElement('p');
    total.className = "text-xl font-bold text-blue-600 mt-4";
    total.textContent = `Total: ${reserva.ImporteTotal}€`;
    container.appendChild(total);
}

// Si estamos en modo consulta, ocultamos el botón de confirmación
if (esModoConsulta && btnFinalizar) {
    btnFinalizar.classList.add('hidden');
}

/**
 * GESTIÓN DE FINALIZACIÓN
 * Solo ejecuta la llamada a base de datos si NO estamos consultando una reserva pasada.
 */
if (btnFinalizar) {
    btnFinalizar.addEventListener('click', async () => {
        if (esModoConsulta) return;

        try {
            const result = await controller.makeReservation(reserva);
            
            // Evaluamos la respuesta robustecida del servidor
            if (result && result.success === true) {
                // Marcamos éxito en sesión para mostrar el aviso en index.html
                sessionStorage.setItem('reservaExito', 'true');
                limpiarSesion();
                window.location.href = 'index.html';
            } else {
                // Capturamos el mensaje específico enviado por el PHP o mensaje por defecto
                const errorMsg = result?.message || "No se ha recibido una respuesta válida del servidor.";
                alert("Error al procesar la reserva: " + errorMsg);
            }
        } catch (error) {
            console.error("Fallo crítico en el proceso de reserva:", error);
            alert("Error de conexión. Por favor, verifica tu internet e inténtalo de nuevo.");
        }
    });
}

/**
 * GESTIÓN DE CANCELACIÓN
 * Permite al usuario retroceder sin guardar cambios.
 */
if (btnCancelar) {
    btnCancelar.addEventListener('click', () => {
        limpiarSesion();
        window.location.href = 'index.html';
    });
}

/**
 * LIMPIEZA DE ESTADOS DE SESIÓN
 */
function limpiarSesion() {
    sessionStorage.removeItem('reservaProvisional');
    sessionStorage.removeItem('modoConsulta');
    sessionStorage.removeItem('selectedVehicleId');
}

// Limpieza automática si el usuario abandona la página o recarga
window.addEventListener('beforeunload', () => {
    // Si el usuario sale del flujo (excepto al finalizar con éxito), limpiamos estados temporales
    if (sessionStorage.getItem('reservaProvisional')) {
        sessionStorage.removeItem('modoConsulta');
    }
});