/**
 * src/reservas.js
 * * Gestiona la lógica de la reserva y el estado de la vista.
 */

import { VehiclesController } from './Infrastructure/Controllers/VehiclesController.js';
import { UserController } from './Infrastructure/Controllers/UserController.js';

const vehiclesController = new VehiclesController();
const userController = new UserController();

async function initReserva() {
    // Referencias a contenedores de vista
    const formContainer = document.getElementById('form-container');
    const errorView = document.getElementById('error-view');
    
    const vehicleId = sessionStorage.getItem('selectedVehicleId');
    const user = userController.getCurrentUser();

    // 1. Validación: Si falta info, mostramos la vista de error en lugar de redirigir
    if (!vehicleId || !user) {
        formContainer.classList.add('hidden');
        errorView.classList.remove('hidden');
        return;
    }

    const allVehicles = await vehiclesController.renderVehicleList();
    const vehicle = allVehicles.find(v => (v.ID || v.id) == vehicleId);
    
    if (!vehicle) {
        formContainer.classList.add('hidden');
        errorView.classList.remove('hidden');
        return;
    }

    // 2. Referencias a elementos del formulario
    const summaryEl = document.getElementById('vehicle-summary');
    const form = document.getElementById('reserva-form');
    const inputInicio = document.getElementById('fechaInicio');
    const inputFin = document.getElementById('fechaFin');
    const precioTotalDisplay = document.getElementById('precioTotal');
    const cancelarBtn = document.getElementById('cancelar-btn');

    summaryEl.textContent = `Reservando: ${vehicle.marca} ${vehicle.modelo} (${vehicle.precio}€/día)`;

    // 3. Lógica de cálculo del precio total
    const calcularPrecio = () => {
        const inicio = new Date(inputInicio.value);
        const fin = new Date(inputFin.value);
        
        if (fin > inicio) {
            const diffDays = Math.ceil(Math.abs(fin - inicio) / (1000 * 60 * 60 * 24));
            precioTotalDisplay.textContent = `${(diffDays * parseFloat(vehicle.precio)).toFixed(2)}€`;
        } else {
            precioTotalDisplay.textContent = "0€";
        }
    };

    inputInicio.addEventListener('change', calcularPrecio);
    inputFin.addEventListener('change', calcularPrecio);

    // 4. Gestión del botón CANCELAR (limpia sesión y redirige)
    cancelarBtn.addEventListener('click', () => {
        sessionStorage.removeItem('selectedVehicleId');
        window.location.href = 'index.html';
    });

    // 5. Gestión del botón CONFIRMAR (envío al servidor)
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const reservaData = {
            UsuarioID: user.id,
            VehiculoID: vehicleId,
            FechaInicio: inputInicio.value,
            HoraInicio: "10:00:00",
            FechaFin: inputFin.value,
            HoraFin: "10:00:00",
            MetodoPago: document.getElementById('metodoPago').value,
            ImporteTotal: parseFloat(precioTotalDisplay.textContent.replace('€', ''))
        };

        try {
            const result = await vehiclesController.makeReservation(reservaData);
            
            // Verificamos si la respuesta del backend tiene éxito
            if (result && (result.success === true)) {
                alert("¡Reserva realizada con éxito!");
                sessionStorage.removeItem('selectedVehicleId');
                window.location.href = 'index.html';
            } else {
                alert("Error: " + (result.error || "No se pudo procesar la reserva."));
            }
        } catch (error) {
            alert("Error de conexión con el servidor.");
        }
    });
}

document.addEventListener('DOMContentLoaded', initReserva);