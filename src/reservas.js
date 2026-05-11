/**
 * src/reservas.js
 * Orquestador completo de la vista de reservas de AutoZen.
 * Gestiona: 
 * - Carga de vehículo (Triple verificación de ID).
 * - Calendarios inteligentes con Flatpickr (Días bloqueados).
 * - Máscaras de entrada para tarjetas de crédito.
 * - Validación de reglas de negocio (Límite Bizum 1000€).
 * - Flujo de edición vs reserva nueva.
 */

import { VehiclesController } from './Infrastructure/Controllers/VehiclesController.js';
import { UserController } from './Infrastructure/Controllers/UserController.js';
import { ReservasController } from './Infrastructure/Controllers/ReservasController.js';

const vehiclesController = new VehiclesController();
const userController = new UserController();
const reservasController = new ReservasController();

async function initReserva() {
    // ---------------------------------------------------------
    // 1. REFERENCIAS AL DOM (Captura de elementos)
    // ---------------------------------------------------------
    const formContainer = document.getElementById('form-container');
    const errorView = document.getElementById('error-view');
    const summaryEl = document.getElementById('vehicle-summary');
    const form = document.getElementById('reserva-form');
    const precioTotalDisplay = document.getElementById('precioTotal');
    const submitBtn = document.getElementById('btn-confirmar');

    // Campos de Pago
    const radioEfectivo = document.querySelector('input[value="EFECTIVO"]');
    const radioDigital = document.querySelector('input[value="DIGITAL"]');
    const pasarelaDigital = document.getElementById('pasarela-digital');
    const inputNumTarjeta = document.getElementById('numTarjeta');
    const inputExpTarjeta = document.getElementById('expTarjeta');
    const inputCvvTarjeta = document.getElementById('cvvTarjeta');
    const inputTelBizum = document.getElementById('telBizum');

    // ---------------------------------------------------------
    // 2. GESTIÓN DE SESIÓN Y CARGA DE VEHÍCULO
    // ---------------------------------------------------------
    const esEdicion = sessionStorage.getItem('editandoReserva') === 'true';
    const reservaPrevia = JSON.parse(sessionStorage.getItem('reservaProvisional') || '{}');
    
    // Triple verificación para obtener el ID del vehículo
    const urlParams = new URLSearchParams(window.location.search);
    let vehicleId = urlParams.get('id') || 
                    sessionStorage.getItem('selectedVehicleId') || 
                    (esEdicion ? (reservaPrevia.VehiculoID || reservaPrevia.id_vehiculo) : null);
        
    const user = userController.getCurrentUser();

    // Validamos que existan los datos mínimos
    if (!vehicleId || !user) {
        console.error("❌ Error de acceso: No hay vehículo o usuario.");
        if (formContainer) formContainer.classList.add('hidden');
        if (errorView) errorView.classList.remove('hidden');
        return;
    }

    // Buscamos el objeto vehículo en la base de datos
    const allVehicles = await vehiclesController.renderVehicleList();
    const vehicle = allVehicles.find(v => (v.ID || v.id) == vehicleId);
    
    if (!vehicle) {
        console.error("❌ Vehículo no encontrado en la flota.");
        if (formContainer) formContainer.classList.add('hidden');
        if (errorView) errorView.classList.remove('hidden');
        return;
    }

    // ---------------------------------------------------------
    // 3. CONFIGURACIÓN DE CALENDARIOS (Flatpickr)
    // ---------------------------------------------------------
    const inputInicio = document.getElementById('fechaInicioFlatpickr');
    const inputFin = document.getElementById('fechaFinFlatpickr');
    
    // Obtenemos días ya ocupados desde el servidor
    const fechasOcupadas = await reservasController.getOccupiedDates(vehicleId);

    const fpConfigBase = {
        locale: "es",
        dateFormat: "Y-m-d",
        altInput: true,
        altFormat: "d/m/Y",
        minDate: "today",
        disable: fechasOcupadas,
        onChange: function(selectedDates, dateStr, instance) {
            if (instance.element.id === 'fechaInicioFlatpickr') {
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

    // Si estamos editando, cargamos las fechas que ya tenía la reserva
    if (esEdicion && (reservaPrevia.FechaInicio || reservaPrevia.fecha_inicio)) {
        fpInicio.setDate(reservaPrevia.FechaInicio || reservaPrevia.fecha_inicio);
        fpFin.setDate(reservaPrevia.FechaFin || reservaPrevia.fecha_fin);
    }

    // ---------------------------------------------------------
    // 4. MÁSCARAS DE ENTRADA (UX de Pago)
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
    // 5. REGLAS DE NEGOCIO Y CÁLCULO
    // ---------------------------------------------------------
    const actualizarPrecio = () => {
        const d1 = fpInicio.selectedDates[0];
        const d2 = fpFin.selectedDates[0];
        const precioDiario = parseFloat(vehicle.Precio || vehicle.precio || vehicle.PrecioDiario || 0);

        if (d1 && d2 && d2 > d1) {
            const dias = Math.ceil((d2 - d1) / (1000 * 60 * 60 * 24));
            const total = dias * precioDiario;
            precioTotalDisplay.textContent = `${total.toFixed(2)}€`;
        } else {
            precioTotalDisplay.textContent = "0.00€";
        }
    };

    /**
     * Validación de los campos de pago según el método seleccionado.
     * Incluye la restricción de los 1.000€ para Bizum.
     */
    const validarDatosPago = (metodo, total) => {
        if (metodo === 'EFECTIVO') return true;

        if (metodo === 'TARJETA') {
            if (inputNumTarjeta.value.replace(/\s/g, '').length !== 16) {
                alert("Por favor, introduce los 16 dígitos de la tarjeta.");
                return false;
            }
            if (inputCvvTarjeta.value.length !== 3) {
                alert("El código CVV debe tener 3 dígitos.");
                return false;
            }
            return true;
        }

        if (metodo === 'BIZUM') {
            // REGLA CRÍTICA: Límite de importe para Bizum
            if (total > 1000) {
                alert("Has superado los mil euros y es incompatible con el Bizum. Por favor, seleccione otro método de pago.");
                return false;
            }
            if (!/^[67]\d{8}$/.test(inputTelBizum.value)) {
                alert("El número de teléfono para Bizum no es válido.");
                return false;
            }
            return true;
        }
        return false;
    };

    // ---------------------------------------------------------
    // 6. INTERFAZ DINÁMICA
    // ---------------------------------------------------------
    radioEfectivo?.addEventListener('change', () => {
        pasarelaDigital.classList.add('hidden');
        submitBtn.querySelector('span').textContent = "Confirmar Reserva";
    });

    radioDigital?.addEventListener('change', () => {
        pasarelaDigital.classList.remove('hidden');
        submitBtn.querySelector('span').textContent = "Confirmar y Pagar";
    });

    document.querySelectorAll('input[name="subMetodo"]').forEach(radio => {
        radio.addEventListener('change', (e) => {
            const esTarjeta = e.target.value === 'TARJETA';
            document.getElementById('inputs-tarjeta').classList.toggle('hidden', !esTarjeta);
            document.getElementById('inputs-bizum').classList.toggle('hidden', esTarjeta);
        });
    });

    // ---------------------------------------------------------
    // 7. ENVÍO FINAL DE LA RESERVA
    // ---------------------------------------------------------
    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Validar que se hayan seleccionado fechas
        if (!fpInicio.selectedDates[0] || !fpFin.selectedDates[0]) {
            alert("Selecciona las fechas de recogida y devolución.");
            return;
        }

        // Determinar método de pago seleccionado
        const subMetodo = document.querySelector('input[name="subMetodo"]:checked');
        const metodoFinal = radioDigital.checked ? (subMetodo ? subMetodo.value : "DIGITAL") : "EFECTIVO";
        const importeFinal = parseFloat(precioTotalDisplay.textContent);

        // Validar reglas de pago e importe
        if (!validarDatosPago(metodoFinal, importeFinal)) return;

        // Feedback visual de carga
        const originalBtnText = submitBtn.innerHTML;
        submitBtn.disabled = true;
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
            let resultado;
            if (esEdicion && reservaData.ID) {
                resultado = await reservasController.updateReservation(reservaData);
            } else {
                resultado = await reservasController.makeReservation(reservaData);
            }

            if (resultado.success) {
                // Guardamos información para la vista del justificante
                sessionStorage.setItem('reservaProvisional', JSON.stringify({
                    ...reservaData,
                    VehiculoNombre: `${vehicle.Marca || vehicle.marca} ${vehicle.Modelo || vehicle.modelo}`
                }));
                sessionStorage.removeItem('editandoReserva');
                window.location.href = 'justificante.html';
            } else {
                alert("No se pudo completar: " + (resultado.message || "Error desconocido"));
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtnText;
            }
        } catch (err) {
            console.error("Error en el envío:", err);
            alert("Error de conexión con el servidor.");
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalBtnText;
        }
    });

    // ---------------------------------------------------------
    // 8. CARGA INICIAL DE LA VISTA
    // ---------------------------------------------------------
    // Mostrar nombre del vehículo en el resumen
    summaryEl.innerHTML = `<span>Vehículo seleccionado: <b>${vehicle.Marca || vehicle.marca} ${vehicle.Modelo || vehicle.modelo}</b></span>`;
    
    // Calcular precio si hay datos previos
    actualizarPrecio();

    // Botón Cancelar
    document.getElementById('cancelar-btn').onclick = () => {
        sessionStorage.removeItem('editandoReserva');
        window.location.href = 'index.html';
    };
}

// Arrancamos la lógica al cargar el DOM
document.addEventListener('DOMContentLoaded', initReserva);