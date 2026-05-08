/**
 * src/reservas.js
 * Gestiona la lógica de la reserva y el flujo de confirmación/edición.
 * * Funcionalidades clave:
 * 1. Detecta si el usuario está en modo "Edición" mediante sessionStorage.
 * 2. Precarga datos existentes si se trata de una modificación.
 * 3. Permite cambiar el vehículo incluso estando en modo edición.
 * 4. Calcula el precio dinámicamente según las fechas seleccionadas.
 * 5. Mantiene el ID original de la reserva para permitir el UPDATE en base de datos.
 */

import { VehiclesController } from './Infrastructure/Controllers/VehiclesController.js';
import { UserController } from './Infrastructure/Controllers/UserController.js';

const vehiclesController = new VehiclesController();
const userController = new UserController();

async function initReserva() {
    // Referencias a contenedores de vista para gestión de errores
    const formContainer = document.getElementById('form-container');
    const errorView = document.getElementById('error-view');
    
    // 1. DETECCIÓN DE MODO (NUEVA VS EDICIÓN)
    const esEdicion = sessionStorage.getItem('editandoReserva') === 'true';
    const reservaPrevia = JSON.parse(sessionStorage.getItem('reservaProvisional'));
    
    /**
     * Lógica de ID de vehículo: 
     * Priorizamos 'selectedVehicleId' (por si el usuario viene del catálogo tras darle a "Cambiar vehículo").
     * Si no hay uno nuevo seleccionado, usamos el que ya tenía la reserva.
     */
    const vehicleId = sessionStorage.getItem('selectedVehicleId') || 
                     (esEdicion ? (reservaPrevia.VehiculoID || reservaPrevia.id_vehiculo) : null);
        
    const user = userController.getCurrentUser();

    // Validación de seguridad: Si no hay datos críticos, mostramos error
    if (!vehicleId || !user) {
        if (formContainer) formContainer.classList.add('hidden');
        if (errorView) errorView.classList.remove('hidden');
        return;
    }

    // Obtenemos la lista de vehículos para extraer los detalles del coche actual
    const allVehicles = await vehiclesController.renderVehicleList();
    const vehicle = allVehicles.find(v => (v.ID || v.id) == vehicleId);
    
    if (!vehicle) {
        if (formContainer) formContainer.classList.add('hidden');
        if (errorView) errorView.classList.remove('hidden');
        return;
    }

    // 2. REFERENCIAS A ELEMENTOS DEL DOM
    const summaryEl = document.getElementById('vehicle-summary');
    const form = document.getElementById('reserva-form');
    const inputInicio = document.getElementById('fechaInicio');
    const inputFin = document.getElementById('fechaFin');
    const inputPago = document.getElementById('metodoPago');
    const precioTotalDisplay = document.getElementById('precioTotal');
    const cancelarBtn = document.getElementById('cancelar-btn');
    const submitBtn = form.querySelector('button[type="submit"]');

    // 3. PERSONALIZACIÓN DE LA INTERFAZ SEGÚN EL MODO
    if (esEdicion) {
        // Añadimos un enlace para permitir cambiar el coche
        summaryEl.innerHTML = `
            <div class="flex flex-col">
                <span class="text-slate-500 text-sm font-medium">Editando Reserva:</span>
                <span class="text-blue-600 font-black text-xl">${vehicle.marca} ${vehicle.modelo}</span>
                <button id="btn-cambiar-coche" class="text-left text-xs text-slate-400 underline hover:text-blue-500 mt-1">
                    ¿Prefieres elegir otro vehículo?
                </button>
            </div>
        `;
        
        if (submitBtn) submitBtn.textContent = "Revisar Modificación";
        
        // PRECARGA DE DATOS: Rellenamos el formulario con lo que ya tenía la reserva
        if (reservaPrevia) {
            inputInicio.value = reservaPrevia.FechaInicio || "";
            inputFin.value = reservaPrevia.FechaFin || "";
            if (inputPago) inputPago.value = reservaPrevia.MetodoPago || "Tarjeta";
        }

        // Evento para cambiar de coche (nos manda al catálogo)
        document.getElementById('btn-cambiar-coche').onclick = (e) => {
            e.preventDefault();
            // Limpiamos el ID seleccionado para que el catálogo fuerce una nueva elección
            sessionStorage.removeItem('selectedVehicleId'); 
            window.location.href = 'index.html';
        };

    } else {
        summaryEl.textContent = `Reservando: ${vehicle.marca} ${vehicle.modelo} (${vehicle.precio}€/día)`;
    }

    // 4. LÓGICA DE CÁLCULO DE PRECIO
    const calcularDias = (inicio, fin) => {
        const fechaIn = new Date(inicio);
        const fechaOut = new Date(fin);
        const diffTime = Math.abs(fechaOut - fechaIn);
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

    if (inputInicio.value && inputFin.value) {
        calcularPrecio();
    }

    // 5. GESTIÓN DEL BOTÓN CANCELAR
    cancelarBtn.addEventListener('click', () => {
        if (esEdicion) {
            window.location.href = 'justificante.html';
        } else {
            sessionStorage.removeItem('selectedVehicleId');
            window.location.href = 'index.html';
        }
    });

    // 6. GESTIÓN DEL ENVÍO DEL FORMULARIO
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const reservaProvisional = {
            ID: esEdicion ? reservaPrevia.ID : null, 
            UsuarioID: user.id,
            VehiculoID: vehicleId,
            VehiculoNombre: `${vehicle.marca} ${vehicle.modelo}`,
            FechaInicio: inputInicio.value,
            HoraInicio: reservaPrevia?.HoraInicio || "10:00:00",
            FechaFin: inputFin.value,
            HoraFin: reservaPrevia?.HoraFin || "10:00:00",
            MetodoPago: inputPago.value,
            ImporteTotal: parseFloat(precioTotalDisplay.textContent.replace('€', '')),
            Dias: calcularDias(inputInicio.value, inputFin.value)
        };

        sessionStorage.setItem('reservaProvisional', JSON.stringify(reservaProvisional));
        sessionStorage.setItem('modoConsulta', 'true');
        
        window.location.href = 'justificante.html';
    });
}

document.addEventListener('DOMContentLoaded', initReserva);