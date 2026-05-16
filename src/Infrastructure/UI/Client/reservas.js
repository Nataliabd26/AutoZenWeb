/**
 * src/Infrastructure/UI/Client/reservas.js
 * Orquestador completo de la vista de reservas de AutoZen.
 * Gestiona: 
 * - Carga de vehículo (Triple verificación de ID).
 * - Calendarios inteligentes con Flatpickr (Días bloqueados).
 * - Máscaras de entrada avanzadas para pasarelas financieras.
 * - Reglas de Negocio: Bloqueo de Bizum > 1000€ (Tarjeta y Efectivo permitidos).
 * - Validaciones de formato Regex de tarjetas, CVV, Caducidad y Bizum (6x/7x).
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
    const pasarelaDigital = document.getElementById('pasarela-digital'); 
    
    // Selectores internos de la pasarela digital (Tabs en HTML)
    const tabTarjeta = document.getElementById('tab-tarjeta');
    const tabBizum = document.getElementById('tab-bizum');

    // Inputs de pago para máscaras y validaciones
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

    const response = await vehiclesController.renderVehicleList();
    let allVehicles = [];

    // ===================================================================
    // PARCHE DE SEGURIDAD CRÍTICO: Extraer el array real de vehículos
    // ===================================================================
    if (response && Array.isArray(response)) {
        allVehicles = response;
    } else if (response && typeof response === 'object') {
        allVehicles = response.vehiculos || response.vehicles || response.data || [];
    }
    // ===================================================================

    const vehicle = allVehicles.find(v => (v.ID || v.id) == vehicleId);
    
    if (!vehicle) {
        alert("Vehículo no encontrado.");
        window.location.href = 'index.html';
        return;
    }

    if (vehiculoNombreDisplay) {
        vehiculoNombreDisplay.textContent = `${vehicle.Marca || vehicle.marca} ${vehicle.Modelo || vehicle.modelo}`;
    }

    if (esEdicion && vehiculoNombreDisplay) {
        const spanEdit = document.createElement('span');
        spanEdit.className = "block text-[10px] text-amber-500 font-bold uppercase mt-1";
        spanEdit.textContent = "(Vehículo fijo en modo edición)";
        vehiculoNombreDisplay.appendChild(spanEdit);
    }

    // ---------------------------------------------------------
    // 3. CONFIGURACIÓN DE CALENDARIOS Y CONTROL DE PRECIOS
    // ---------------------------------------------------------
    const inputInicio = document.getElementById('fechaInicioFlatpickr');
    const inputFin = document.getElementById('fechaFinFlatpickr');
    
    const fechasOcupadas = await reservasController.getOccupiedDates(vehicleId);

    const actualizarPrecio = () => {
        const d1 = fpInicio?.selectedDates[0];
        const d2 = fpFin?.selectedDates[0];
        const precioDiario = parseFloat(vehicle.Precio || vehicle.precio || 0);
        let total = 0;

        if (d1 && d2 && d2 >= d1) {
            const diffTime = Math.abs(d2 - d1);
            const dias = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1; 
            total = dias * precioDiario;
            precioTotalDisplay.textContent = `${total.toFixed(2)}€`;
        } else if (esEdicion && reservaPrevia.ImporteTotal) {
            total = parseFloat(reservaPrevia.ImporteTotal);
            precioTotalDisplay.textContent = `${total.toFixed(2)}€`;
        } else {
            precioTotalDisplay.textContent = "0.00€";
        }

        // CONTROL DINÁMICO REGLA DE NEGOCIO: Evaluación del Límite de Bizum (1.000€)
        if (total > 1000) {
            if (tabBizum) {
                tabBizum.disabled = true;
                // Modificación visual para indicar al cliente que está deshabilitado
                const labelBizum = document.querySelector('label[for="tab-bizum"]');
                if (labelBizum) {
                    labelBizum.classList.add('opacity-40', 'cursor-not-allowed', 'bg-slate-100');
                    labelBizum.classList.remove('bg-white');
                    labelBizum.innerHTML = `<span class="text-slate-400 text-lg font-black tracking-tight font-sans">b!</span> Bizum (Límite Máx Superado)`;
                }
                // Si el usuario tenía Bizum seleccionado de antes, lo forzamos a cambiar a Tarjeta
                if (tabBizum.checked && tabTarjeta) {
                    tabTarjeta.checked = true;
                }
            }
        } else {
            if (tabBizum) {
                tabBizum.disabled = false;
                const labelBizum = document.querySelector('label[for="tab-bizum"]');
                if (labelBizum) {
                    labelBizum.classList.remove('opacity-40', 'cursor-not-allowed', 'bg-slate-100');
                    labelBizum.classList.add('bg-white');
                    labelBizum.innerHTML = `<span class="text-emerald-500 text-lg font-black tracking-tight font-sans">b!</span> Bizum`;
                }
            }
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

    if (esEdicion && (reservaPrevia.FechaInicio || reservaPrevia.fecha_inicio)) {
        fpInicio.setDate(reservaPrevia.FechaInicio || reservaPrevia.fecha_inicio);
        fpFin.setDate(reservaPrevia.FechaFin || reservaPrevia.fecha_fin);
        
        if (reservaPrevia.MetodoPago === "EFECTIVO") {
            if (radioEfectivo) radioEfectivo.checked = true;
            pasarelaDigital?.classList.add('hidden');
        } else if (reservaPrevia.MetodoPago === "DIGITAL") {
            if (radioDigital) radioDigital.checked = true;
            pasarelaDigital?.classList.remove('hidden');
        }
    }

    // ---------------------------------------------------------
    // 4. MÁSCARAS DE ENTRADA INTELIGENTES
    // ---------------------------------------------------------
    inputNumTarjeta?.addEventListener('input', (e) => {
        let v = e.target.value.replace(/\D/g, ''); 
        let formateado = v.match(/.{1,4}/g)?.join(' ') || v;
        e.target.value = formateado.substring(0, 19); // 16 números + 3 espacios delimitadores
    });

    inputExpTarjeta?.addEventListener('input', (e) => {
        let v = e.target.value.replace(/\D/g, '');
        if (v.length > 2) {
            e.target.value = v.substring(0, 2) + ' / ' + v.substring(2, 4);
        } else {
            e.target.value = v;
        }
    });

    inputCvvTarjeta?.addEventListener('input', (e) => {
        // Limita a caracteres numéricos y longitud máxima estricta de 3 dígitos
        e.target.value = e.target.value.replace(/\D/g, '').substring(0, 3);
    });

    inputTelBizum?.addEventListener('input', (e) => {
        // Limita a caracteres numéricos y longitud máxima estricta de 9 dígitos
        e.target.value = e.target.value.replace(/\D/g, '').substring(0, 9);
    });

    // ---------------------------------------------------------
    // 5. LÓGICA DE NEGOCIO Y VALIDACIÓN FINANCIERA (OPTIMIZADA)
    // ---------------------------------------------------------
    const validarDatosPago = (metodo, total) => {
        if (metodo === 'EFECTIVO') return true;
        
        // Comprobar cuál de los dos botones de radio internos está seleccionado
        const esBizumActivo = document.getElementById('tab-bizum')?.checked;

        // Limpieza del total por si incluye símbolos
        let totalNumerico = typeof total === 'string' ? parseFloat(total.replace(/[^0-9.]/g, '')) : total;
        if (isNaN(totalNumerico)) totalNumerico = 0;

        if (esBizumActivo) {
            // Regla de Bizum < 1000€
            if (totalNumerico > 1000) {
                alert("Las transacciones mediante Bizum no pueden superar el límite permitido de 1.000€. Por favor, seleccione Tarjeta de Crédito/Débito o pago en Efectivo.");
                return false;
            }

            const valorBizum = inputTelBizum?.value.trim() || '';
            const regexBizum = /^[67]\d{8}$/;
            if (!regexBizum.test(valorBizum)) {
                alert("El número de teléfono para Bizum no es válido. Debe constar de 9 dígitos numéricos y comenzar por 6 o 7.");
                return false;
            }
        } else {
            // Validación de Tarjeta de Crédito/Débito
            const valorTarjeta = inputNumTarjeta?.value.replace(/\s/g, '') || '';
            if (valorTarjeta.length !== 16) {
                alert("El número de la tarjeta de crédito/débito debe contener exactamente 16 dígitos.");
                return false;
            }

            // Eliminamos absolutamente todos los espacios del campo de texto antes de la verificación
            const valorExp = inputExpTarjeta?.value.replace(/\s/g, '') || '';
            
            // Regex infalible para MM/AA unificado sin espacios intermedios
            const regexExp = /^(0[1-9]|1[0-2])\/\d{2}$/; 

            if (!regexExp.test(valorExp)) {
                alert("La fecha de caducidad de la tarjeta no cumple el formato esperado (MM/AA). Ejemplo válido: 09/29");
                return false;
            }

            const valorCvv = inputCvvTarjeta?.value.trim() || '';
            if (valorCvv.length !== 3) {
                alert("El código de seguridad CVV/CVC debe constar exactamente de 3 dígitos numéricos.");
                return false;
            }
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
    // 7. ENVÍO DE DATOS AL BACKEND CON VALIDACIONES EXIGIDAS 
    // ---------------------------------------------------------
    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        if (!fpInicio.selectedDates[0] || !fpFin.selectedDates[0]) {
            alert("Seleccione las fechas.");
            return;
        }

        const importeFinal = parseFloat(precioTotalDisplay.textContent);
        
        // Mapear el string exacto que exige el ENUM de la BD
        let metodoFinal = "EFECTIVO";
        if (radioDigital?.checked) {
            const esBizumActivo = document.getElementById('tab-bizum')?.checked;
            metodoFinal = esBizumActivo ? "BIZUM" : "TARJETA";
        }

        // Ejecutar motor de validación estricto perimetral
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