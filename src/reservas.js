/**
 * src/reservas.js
 * * Gestiona la lógica de la reserva y el flujo de confirmación.
 * 1. Valida el estado (usuario y vehículo).
 * 2. Calcula el precio total de forma dinámica.
 * 3. Prepara los datos y redirige al usuario a la pantalla de justificante.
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

    // 1. Validación: Si falta info, mostramos la vista de error
    if (!vehicleId || !user) {
        if (formContainer) formContainer.classList.add('hidden');
        if (errorView) errorView.classList.remove('hidden');
        return;
    }

    const allVehicles = await vehiclesController.renderVehicleList();
    const vehicle = allVehicles.find(v => (v.ID || v.id) == vehicleId);
    
    if (!vehicle) {
        if (formContainer) formContainer.classList.add('hidden');
        if (errorView) errorView.classList.remove('hidden');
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
    const calcularDias = (inicio, fin) => {
        const diffTime = Math.abs(new Date(fin) - new Date(inicio));
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    };

    const calcularPrecio = () => {
        const inicio = inputInicio.value;
        const fin = inputFin.value;
        
        if (inicio && fin && new Date(fin) > new Date(inicio)) {
            const total = calcularDias(inicio, fin) * parseFloat(vehicle.precio);
            precioTotalDisplay.textContent = `${total.toFixed(2)}€`;
        } else {
            precioTotalDisplay.textContent = "0€";
        }
    };

    inputInicio.addEventListener('change', calcularPrecio);
    inputFin.addEventListener('change', calcularPrecio);

    // 4. Gestión del botón CANCELAR
    cancelarBtn.addEventListener('click', () => {
        sessionStorage.removeItem('selectedVehicleId');
        window.location.href = 'index.html';
    });

    // 5. Gestión del botón CONFIRMAR: Redirige a justificante.html
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const reservaProvisional = {
            UsuarioID: user.id,
            VehiculoID: vehicleId,
            VehiculoNombre: `${vehicle.marca} ${vehicle.modelo}`,
            FechaInicio: inputInicio.value,
            HoraInicio: "10:00:00",
            FechaFin: inputFin.value,
            HoraFin: "10:00:00",
            MetodoPago: document.getElementById('metodoPago').value,
            ImporteTotal: parseFloat(precioTotalDisplay.textContent.replace('€', '')),
            Dias: calcularDias(inputInicio.value, inputFin.value)
        };

        // Guardamos en sesión para que justificante.js pueda leerlos
        sessionStorage.setItem('reservaProvisional', JSON.stringify(reservaProvisional));
        
        // Redirigimos a la pantalla de revisión final
        window.location.href = 'justificante.html';
    });
}

document.addEventListener('DOMContentLoaded', initReserva);