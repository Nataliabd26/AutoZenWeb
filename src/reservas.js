/**
 * src/reservas.js
 * Orquestador de la vista de reservas.
 * Gestiona la UI, validaciones de pago y comunica con ReservasController para el guardado.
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
    
    // Normalizamos el ID para evitar problemas de mayúsculas/minúsculas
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
    const inputInicio = document.getElementById('fechaInicio');
    const inputFin = document.getElementById('fechaFin');
    const precioTotalDisplay = document.getElementById('precioTotal');
    const submitBtn = document.getElementById('btn-confirmar');

    const radioEfectivo = document.querySelector('input[value="EFECTIVO"]');
    const radioDigital = document.querySelector('input[value="DIGITAL"]');
    const pasarelaDigital = document.getElementById('pasarela-digital');
    const inputNumTarjeta = document.getElementById('numTarjeta');
    const inputExpTarjeta = document.getElementById('expTarjeta');
    const inputCvvTarjeta = document.getElementById('cvvTarjeta');
    const inputTelBizum = document.getElementById('telBizum');

    // 3. REGLA DE NEGOCIO: BLOQUEO DE CAMBIO DE PAGO
    // Solo permitimos cambiar el método si la reserva original era EFECTIVO.
    if (esEdicion && reservaPrevia) {
        const metodoOriginal = (reservaPrevia.MetodoPago || reservaPrevia.metodo_pago || "").toUpperCase();
        
        if (metodoOriginal !== "EFECTIVO" && metodoOriginal !== "") {
            radioEfectivo.disabled = true;
            radioDigital.disabled = true;
            
            const aviso = document.createElement('p');
            aviso.className = "text-xs text-red-500 mt-1 font-bold";
            aviso.textContent = "⚠ No se puede cambiar el método de pago de una reserva ya pagada (" + metodoOriginal + ").";
            radioDigital.parentElement.parentElement.appendChild(aviso);
        }
    }

    // 4. MÁSCARAS UX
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

    // 5. INTERFAZ DINÁMICA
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

    // 6. PRECIO
    const actualizarPrecio = () => {
        const d1 = new Date(inputInicio.value);
        const d2 = new Date(inputFin.value);
        if (!isNaN(d1) && !isNaN(d2) && d2 > d1) {
            const dias = Math.ceil((d2 - d1) / (1000 * 60 * 60 * 24));
            const total = dias * parseFloat(vehicle.precio);
            precioTotalDisplay.textContent = `${total.toFixed(2)}€`;
        } else {
            precioTotalDisplay.textContent = "0.00€";
        }
    };

    inputInicio.addEventListener('change', actualizarPrecio);
    inputFin.addEventListener('change', actualizarPrecio);

    // 7. VALIDACIÓN PAGO
    const validarDatosPago = (metodo) => {
        if (metodo === 'EFECTIVO') return true;
        if (metodo === 'TARJETA') {
            if (inputNumTarjeta.value.replace(/\s/g, '').length !== 16) return alert("Tarjeta inválida.");
            if (!/^\d{2} \/ \d{2}$/.test(inputExpTarjeta.value)) return alert("Fecha expiración inválida.");
            if (inputCvvTarjeta.value.length !== 3) return alert("CVV inválido.");
        }
        if (metodo === 'BIZUM') {
            if (!/^[67]\d{8}$/.test(inputTelBizum.value)) return alert("Teléfono Bizum inválido.");
        }
        return true;
    };

    // 8. SUBMIT
    form.addEventListener('submit', async (e) => {
        e.preventDefault();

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
            FechaInicio: inputInicio.value,
            HoraInicio: "10:00",
            FechaFin: inputFin.value,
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

    // 9. CARGA INICIAL
    summaryEl.innerHTML = `<span>Vehículo: <b>${vehicle.marca} ${vehicle.modelo}</b></span>`;
    
    if (esEdicion && reservaPrevia) {
        inputInicio.value = reservaPrevia.FechaInicio || reservaPrevia.fecha_inicio;
        inputFin.value = reservaPrevia.FechaFin || reservaPrevia.fecha_fin;
        
        const met = (reservaPrevia.MetodoPago || reservaPrevia.metodo_pago || "").toUpperCase();
        if (met !== "EFECTIVO" && met !== "") {
            radioDigital.checked = true;
            pasarelaDigital.classList.remove('hidden');
        } else {
            radioEfectivo.checked = true;
        }
        actualizarPrecio();
    }

    document.getElementById('cancelar-btn').onclick = () => {
        sessionStorage.removeItem('editandoReserva');
        window.location.href = esEdicion ? 'justificante.html' : 'index.html';
    };
}

document.addEventListener('DOMContentLoaded', initReserva);