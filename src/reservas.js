/**
 * src/reservas.js
 * Orquestador de la vista de reservas.
 * Incorpora Flatpickr para un calendario inteligente estilo Booking (días tachados).
 */

import { VehiclesController } from './Infrastructure/Controllers/VehiclesController.js';
import { UserController } from './Infrastructure/Controllers/UserController.js';
import { ReservasController } from './Infrastructure/Controllers/ReservasController.js';

const vehiclesController = new VehiclesController();
const userController = new UserController();
const reservasController = new ReservasController();

async function initReserva() {
    const formContainer = document.getElementById('form-container');
    const errorView = document.getElementById('error-view');
    
    // 1. CONTROL DE SESIÓN Y DATOS INICIALES
    const esEdicion = sessionStorage.getItem('editandoReserva') === 'true';
    const reservaPrevia = JSON.parse(sessionStorage.getItem('reservaProvisional'));
    
    if (reservaPrevia && reservaPrevia.id && !reservaPrevia.ID) {
        reservaPrevia.ID = reservaPrevia.id;
    }

    const vehicleId = sessionStorage.getItem('selectedVehicleId') || 
                     (esEdicion ? (reservaPrevia.VehiculoID || reservaPrevia.id_vehiculo) : null);
        
    const user = userController.getCurrentUser();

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

    // 2. REFERENCIAS AL DOM
    const summaryEl = document.getElementById('vehicle-summary');
    const form = document.getElementById('reserva-form');
    
    // Referenciamos los IDs preparados para Flatpickr
    const inputInicio = document.getElementById('fechaInicioFlatpickr');
    const inputFin = document.getElementById('fechaFinFlatpickr');
    
    const precioTotalDisplay = document.getElementById('precioTotal');
    const submitBtn = document.getElementById('btn-confirmar');

    const radioEfectivo = document.querySelector('input[value="EFECTIVO"]');
    const radioDigital = document.querySelector('input[value="DIGITAL"]');
    const pasarelaDigital = document.getElementById('pasarela-digital');
    const inputNumTarjeta = document.getElementById('numTarjeta');
    const inputExpTarjeta = document.getElementById('expTarjeta');
    const inputCvvTarjeta = document.getElementById('cvvTarjeta');
    const inputTelBizum = document.getElementById('telBizum');

    // ---------------------------------------------------------
    // 3. INICIALIZACIÓN DE FLATPICKR (CALENDARIO INTELIGENTE)
    // ---------------------------------------------------------
    
    // Obtenemos del servidor las fechas ya reservadas para este coche
    const fechasOcupadas = await reservasController.getOccupiedDates(vehicleId);

    const fpConfigBase = {
        locale: "es", 
        dateFormat: "Y-m-d", 
        altInput: true, 
        altFormat: "d/m/Y", 
        minDate: "today", 
        disable: fechasOcupadas, // Bloquea y tacha automáticamente los días ocupados
        onChange: function(selectedDates, dateStr, instance) {
            // Si cambia la fecha de recogida, la de devolución no puede ser anterior
            if (instance.element.id === 'fechaInicioFlatpickr') {
                fpFin.set('minDate', dateStr);
            }
            actualizarPrecio();
        }
    };

    // Instancia para fecha de recogida
    const fpInicio = flatpickr(inputInicio, fpConfigBase);

    // Instancia para fecha de devolución
    const fpFin = flatpickr(inputFin, {
        ...fpConfigBase,
        onChange: function() {
            actualizarPrecio();
        }
    });

    // Carga de fechas si estamos editando
    if (esEdicion && reservaPrevia) {
        const fIni = reservaPrevia.FechaInicio || reservaPrevia.fecha_inicio;
        const fFin = reservaPrevia.FechaFin || reservaPrevia.fecha_fin;
        if (fIni) fpInicio.setDate(fIni);
        if (fFin) fpFin.setDate(fFin);
    }

    // ---------------------------------------------------------
    // 4. REGLA DE NEGOCIO: BLOQUEO DE PAGO EN EDICIÓN
    // ---------------------------------------------------------
    if (esEdicion && reservaPrevia) {
        const metodoOriginal = (reservaPrevia.MetodoPago || reservaPrevia.metodo_pago || "").toUpperCase();
        if (metodoOriginal !== "EFECTIVO" && metodoOriginal !== "") {
            radioEfectivo.disabled = true;
            radioDigital.disabled = true;
            const aviso = document.createElement('p');
            aviso.className = "text-xs text-red-500 mt-1 font-bold";
            aviso.textContent = "⚠ El pago (" + metodoOriginal + ") ya ha sido procesado y no puede cambiarse.";
            radioDigital.parentElement.parentElement.appendChild(aviso);
        }
    }

    // 5. MÁSCARAS UX (TARJETA)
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
        e.target.value = e.target.value.replace(/\D/g, '');
    });

    // 6. INTERFAZ DINÁMICA
    radioEfectivo.addEventListener('change', () => {
        pasarelaDigital.classList.add('hidden');
        submitBtn.querySelector('span').textContent = "Confirmar Reserva";
    });

    radioDigital.addEventListener('change', () => {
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

    // 7. CÁLCULO DE PRECIO
    const actualizarPrecio = () => {
        const d1 = fpInicio.selectedDates[0];
        const d2 = fpFin.selectedDates[0];

        if (d1 && d2 && d2 > d1) {
            const dias = Math.ceil((d2 - d1) / (1000 * 60 * 60 * 24));
            const total = dias * parseFloat(vehicle.precio);
            precioTotalDisplay.textContent = `${total.toFixed(2)}€`;
        } else {
            precioTotalDisplay.textContent = "0.00€";
        }
    };

    // 8. VALIDACIÓN PAGO
    const validarDatosPago = (metodo) => {
        if (metodo === 'EFECTIVO') return true;
        if (metodo === 'TARJETA') {
            if (inputNumTarjeta.value.replace(/\s/g, '').length !== 16) return alert("Número de tarjeta incompleto.");
            if (!/^\d{2} \/ \d{2}$/.test(inputExpTarjeta.value)) return alert("Fecha de expiración incorrecta.");
            if (inputCvvTarjeta.value.length !== 3) return alert("CVV incorrecto.");
        }
        if (metodo === 'BIZUM') {
            if (!/^[67]\d{8}$/.test(inputTelBizum.value)) return alert("Número de teléfono Bizum no válido.");
        }
        return true;
    };

    // 9. ENVÍO DE DATOS
    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        if (!fpInicio.selectedDates[0] || !fpFin.selectedDates[0]) {
            return alert("Por favor, selecciona las fechas del viaje.");
        }

        const metodoFinal = radioDigital.checked ? 
            document.querySelector('input[name="subMetodo"]:checked').value : "EFECTIVO";

        if (!validarDatosPago(metodoFinal)) return;

        const btnSpan = submitBtn.querySelector('span');
        submitBtn.disabled = true;
        submitBtn.classList.add('opacity-50');
        btnSpan.textContent = "Procesando...";

        const reservaData = {
            ID: esEdicion ? reservaPrevia.ID : null,
            UsuarioID: user.id,
            VehiculoID: vehicleId,
            FechaInicio: fpInicio.formatDate(fpInicio.selectedDates[0], "Y-m-d"),
            HoraInicio: "10:00",
            FechaFin: fpFin.formatDate(fpFin.selectedDates[0], "Y-m-d"),
            HoraFin: "10:00",
            MetodoPago: metodoFinal,
            ImporteTotal: parseFloat(precioTotalDisplay.textContent)
        };

        try {
            let resultado;
            if (esEdicion && reservaData.ID) {
                resultado = await reservasController.updateReservation(reservaData);
            } else {
                resultado = await reservasController.makeReservation(reservaData);
            }

            if (resultado.success) {
                sessionStorage.setItem('reservaProvisional', JSON.stringify({
                    ...reservaData,
                    VehiculoNombre: `${vehicle.marca} ${vehicle.modelo}`
                }));
                sessionStorage.setItem('modoConsulta', 'true');
                sessionStorage.removeItem('editandoReserva');
                window.location.href = 'justificante.html';
            } else {
                throw new Error(resultado.message || resultado.error);
            }
        } catch (error) {
            alert("Error: " + error.message);
            submitBtn.disabled = false;
            submitBtn.classList.remove('opacity-50');
            btnSpan.textContent = "Confirmar Reserva";
        }
    });

    // 10. CARGA INICIAL
    summaryEl.innerHTML = `<span>Vehículo: <b>${vehicle.marca} ${vehicle.modelo}</b></span>`;
    
    if (esEdicion && reservaPrevia) {
        actualizarPrecio();
        const met = (reservaPrevia.MetodoPago || reservaPrevia.metodo_pago || "").toUpperCase();
        if (met !== "EFECTIVO" && met !== "") {
            radioDigital.checked = true;
            pasarelaDigital.classList.remove('hidden');
        } else {
            radioEfectivo.checked = true;
        }
    }

    document.getElementById('cancelar-btn').onclick = () => {
        sessionStorage.removeItem('editandoReserva');
        window.location.href = esEdicion ? 'justificante.html' : 'index.html';
    };
}

document.addEventListener('DOMContentLoaded', initReserva);