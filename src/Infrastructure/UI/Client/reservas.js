/**
 * src/Infrastructure/UI/Client/reservas.js
 * Orquestador completo de la vista de reservas de AutoZen.
 * Gestiona: 
 * - Carga de vehículo (Triple verificación de ID).
 * - Calendarios inteligentes con Flatpickr (Días bloqueados).
 * - Máscaras de entrada para tarjetas de crédito.
 * - Validación de reglas de negocio (Límite Bizum 1000€).
 * - Flujo de edición vs reserva nueva.
 */

import { VehiclesController } from '../../Controllers/VehiclesController.js';
import { UserController } from '../../Controllers/UserController.js';
import { ReservasController } from '../../Controllers/ReservasController.js';

const vehiclesController = new VehiclesController();
const userController = new UserController();
const reservasController = new ReservasController();

async function initReserva() {
    // ---------------------------------------------------------
    // 1. REFERENCIAS AL DOM
    // ---------------------------------------------------------
    const form = document.getElementById('reserva-form');
    const vehiculoNombreDisplay = document.getElementById('vehiculo-nombre-display');
    const precioTotalDisplay = document.getElementById('precioTotal');
    const submitBtn = document.getElementById('btn-confirmar');
    
    // Elementos de la Pasarela de Pago (UX Premium)
    const radioEfectivo = document.querySelector('input[value="EFECTIVO"]');
    const radioDigital = document.querySelector('input[value="DIGITAL"]');
    const pasarelaDigital = document.getElementById('pasarela-digital'); // Contenedor opcional
    
    // Inputs de pago para máscaras
    const inputNumTarjeta = document.getElementById('numTarjeta');
    const inputExpTarjeta = document.getElementById('expTarjeta');
    const inputCvvTarjeta = document.getElementById('cvvTarjeta');
    const inputTelBizum = document.getElementById('telBizum');

    // ---------------------------------------------------------
    // 2. GESTIÓN DE SESIÓN Y CARGA DE VEHÍCULO
    // ---------------------------------------------------------
    const esEdicion = sessionStorage.getItem('editandoReserva') === 'true';
    const reservaPrevia = JSON.parse(sessionStorage.getItem('reservaProvisional') || '{}');
    
    const urlParams = new URLSearchParams(window.location.search);
    let vehicleId = urlParams.get('id') || 
                    sessionStorage.getItem('selectedVehicleId') || 
                    (esEdicion ? (reservaPrevia.VehiculoID || reservaPrevia.id_vehiculo) : null);
        
    const user = userController.getCurrentUser();

    if (!vehicleId || !user) {
        window.location.href = 'index.html';
        return;
    }

    // Carga de datos del vehículo desde el controlador
    const allVehicles = await vehiclesController.renderVehicleList();
    const vehicle = allVehicles.find(v => (v.ID || v.id) == vehicleId);
    
    if (!vehicle) {
        alert("Vehículo no encontrado.");
        window.location.href = 'index.html';
        return;
    }

    // Actualizar UI con nombre del vehículo
    if (vehiculoNombreDisplay) {
        vehiculoNombreDisplay.textContent = `${vehicle.Marca || vehicle.marca} ${vehicle.Modelo || vehicle.modelo}`;
    }

    // UX EDICIÓN: Si estamos editando, avisamos que el vehículo es fijo
    if (esEdicion && vehiculoNombreDisplay) {
        const spanEdit = document.createElement('span');
        spanEdit.className = "block text-[10px] text-amber-500 font-bold uppercase mt-1";
        spanEdit.textContent = "(Vehículo fijo en modo edición)";
        vehiculoNombreDisplay.appendChild(spanEdit);
    }

    // ---------------------------------------------------------
    // 3. CONFIGURACIÓN DE CALENDARIOS (Flatpickr)
    // ---------------------------------------------------------
    const inputInicio = document.getElementById('fechaInicioFlatpickr');
    const inputFin = document.getElementById('fechaFinFlatpickr');
    
    // Obtener fechas no disponibles desde el repositorio
    const fechasOcupadas = await reservasController.getOccupiedDates(vehicleId);

    // Definimos actualizarPrecio ANTES para poder usarla en los callbacks
    const actualizarPrecio = () => {
        const d1 = fpInicio?.selectedDates[0];
        const d2 = fpFin?.selectedDates[0];
        const precioDiario = parseFloat(vehicle.Precio || vehicle.precio || 0);

        if (d1 && d2 && d2 >= d1) {
            const diffTime = Math.abs(d2 - d1);
            const dias = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1; // Incluimos el día inicial
            const total = dias * precioDiario;
            precioTotalDisplay.textContent = `${total.toFixed(2)}€`;
        } else if (esEdicion && reservaPrevia.ImporteTotal) {
            // Si carga inicial en edición, mostramos el importe que ya tenía
            precioTotalDisplay.textContent = `${parseFloat(reservaPrevia.ImporteTotal).toFixed(2)}€`;
        } else {
            precioTotalDisplay.textContent = "0.00€";
        }
    };

    const fpConfigBase = {
        locale: "es",
        dateFormat: "Y-m-d",
        altInput: true,
        altFormat: "d/m/Y",
        minDate: "today",
        disable: fechasOcupadas || [],
        onChange: function(selectedDates, dateStr, instance) {
            if (instance.element.id === 'fechaInicioFlatpickr' && fpFin) {
                fpFin.set('minDate', dateStr);
            }
            actualizarPrecio();
        }
    };

    const fpInicio = flatpickr(inputInicio, fpConfigBase);
    const fpFin = flatpickr(inputFin, {
        ...fpConfigBase,
        onChange: () => actualizarPrecio()
    });

    // Precarga de fechas si es edición
    if (esEdicion && (reservaPrevia.FechaInicio || reservaPrevia.fecha_inicio)) {
        fpInicio.setDate(reservaPrevia.FechaInicio || reservaPrevia.fecha_inicio);
        fpFin.setDate(reservaPrevia.FechaFin || reservaPrevia.fecha_fin);
        
        // Precarga de método de pago
        if (reservaPrevia.MetodoPago === "EFECTIVO") {
            if (radioEfectivo) radioEfectivo.checked = true;
            pasarelaDigital?.classList.add('hidden');
        } else if (reservaPrevia.MetodoPago === "DIGITAL") {
            if (radioDigital) radioDigital.checked = true;
            pasarelaDigital?.classList.remove('hidden');
        }
    }

    // ---------------------------------------------------------
    // 4. MÁSCARAS DE ENTRADA Y UX DE PAGO
    // ---------------------------------------------------------
    inputNumTarjeta?.addEventListener('input', (e) => {
        let v = e.target.value.replace(/\D/g, ''); 
        let formateado = v.match(/.{1,4}/g)?.join(' ') || v;
        e.target.value = formateado.substring(0, 19);
    });

    inputExpTarjeta?.addEventListener('input', (e) => {
        let v = e.target.value.replace(/\D/g, '');
        if (v.length > 2) e.target.value = v.substring(0, 2) + ' / ' + v.substring(2, 4);
        else e.target.value = v;
    });

    inputCvvTarjeta?.addEventListener('input', (e) => {
        e.target.value = e.target.value.replace(/\D/g, '').substring(0, 3);
    });

    // ---------------------------------------------------------
    // 5. LÓGICA DE NEGOCIO: VALIDACIONES
    // ---------------------------------------------------------
    const validarDatosPago = (metodo, total) => {
        if (metodo === 'EFECTIVO') return true;
        
        // Regla Bizum/Digital 1000€
        if (total > 1000) {
            alert("Los pagos digitales superan el límite permitido (1.000€). Por favor, use pago en efectivo.");
            return false;
        }
        return true;
    };

    // ---------------------------------------------------------
    // 6. INTERFAZ DINÁMICA (Switch Efectivo/Digital)
    // ---------------------------------------------------------
    radioEfectivo?.addEventListener('change', () => {
        pasarelaDigital?.classList.add('hidden');
        if (submitBtn.querySelector('span')) {
            submitBtn.querySelector('span').textContent = esEdicion ? "Guardar Cambios" : "Confirmar Reserva";
        }
    });

    radioDigital?.addEventListener('change', () => {
        pasarelaDigital?.classList.remove('hidden');
        if (submitBtn.querySelector('span')) {
            submitBtn.querySelector('span').textContent = esEdicion ? "Guardar y Pagar" : "Confirmar y Pagar";
        }
    });

    // ---------------------------------------------------------
    // 7. ENVÍO DE DATOS AL BACKEND
    // ---------------------------------------------------------
    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        if (!fpInicio.selectedDates[0] || !fpFin.selectedDates[0]) {
            alert("Seleccione las fechas.");
            return;
        }

        const importeFinal = parseFloat(precioTotalDisplay.textContent);
        const metodoFinal = radioDigital?.checked ? "DIGITAL" : "EFECTIVO";

        if (!validarDatosPago(metodoFinal, importeFinal)) return;

        submitBtn.disabled = true;
        const originalBtnHTML = submitBtn.innerHTML;
        submitBtn.innerHTML = "<span>Procesando...</span>";

        const reservaData = {
            ID: esEdicion ? (reservaPrevia.ID || reservaPrevia.id) : null,
            UsuarioID: user.id,
            VehiculoID: vehicleId,
            FechaInicio: fpInicio.formatDate(fpInicio.selectedDates[0], "Y-m-d"),
            HoraInicio: "10:00",
            FechaFin: fpFin.formatDate(fpFin.selectedDates[0], "Y-m-d"),
            HoraFin: "10:00",
            MetodoPago: metodoFinal,
            ImporteTotal: importeFinal
        };

        try {
            const resultado = esEdicion ? 
                await reservasController.updateReservation(reservaData) : 
                await reservasController.makeReservation(reservaData);

            if (resultado.success) {
                sessionStorage.setItem('reservaProvisional', JSON.stringify({
                    ...reservaData,
                    VehiculoNombre: `${vehicle.Marca || vehicle.marca} ${vehicle.Modelo || vehicle.modelo}`
                }));
                // No eliminamos editandoReserva aquí, dejamos que el flujo fluya al justificante
                window.location.href = 'justificante.html';
            } else {
                alert("Error: " + resultado.message);
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtnHTML;
            }
        } catch (err) {
            console.error("Error en el proceso:", err);
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalBtnHTML;
        }
    });

    // ---------------------------------------------------------
    // 8. CARGA INICIAL DEL PRECIO
    // ---------------------------------------------------------
    actualizarPrecio();

    const cancelarBtn = document.getElementById('cancelar-btn');
    if(cancelarBtn) {
        cancelarBtn.onclick = () => {
            sessionStorage.removeItem('editandoReserva');
            window.location.href = 'index.html';
        };
    }
}

document.addEventListener('DOMContentLoaded', initReserva);