/**
 * src/Infrastructure/UI/Client/justificante.js
 * Orquestador del resumen final de AutoZen.
 * Gestiona la visualización, la edición condicionada y la cancelación de reservas.
 */

import { UserController } from '../../Controllers/UserController.js';
import { ReservasController } from '../../Controllers/ReservasController.js';

const userController = new UserController();
const reservasController = new ReservasController();

// Elementos del DOM
const container = document.getElementById('datos-reserva');
const userNameDisplay = document.getElementById('user-name-display');
const btnLogout = document.getElementById('logout-btn');

// Botones de acción principales
const btnFinalizar = document.getElementById('btn-finalizar'); // Botón maestro
const btnEditarSecundario = document.getElementById('btn-editar');
const btnAbrirModal = document.getElementById('btn-cancelar-reserva');
const contenedorAccionesSecundarias = document.getElementById('contenedor-acciones-secundarias');
const mensajeRestriccion = document.getElementById('mensaje-restriccion-pago');

// Modal de cancelación
const modal = document.getElementById('modal-cancelar');
const btnConfirmarCancelar = document.getElementById('confirmar-cancelar');
const btnCerrarModal = document.getElementById('cerrar-modal');

// Estado de la reserva recuperado de sessionStorage
const reserva = JSON.parse(sessionStorage.getItem('reservaProvisional'));
const esEdicion = sessionStorage.getItem('editandoReserva') === 'true';
const esModoConsulta = sessionStorage.getItem('modoConsulta') === 'true';

/**
 * 1. INICIALIZACIÓN DE LA VISTA
 */
async function init() {
    const user = userController.getCurrentUser();
    
    // Seguridad: Si no hay usuario o datos de reserva, redirigir al inicio
    if (!user || (!reserva && !esModoConsulta)) {
        window.location.href = 'index.html';
        return;
    }

    // Personalización del Navbar
    if (userNameDisplay) userNameDisplay.textContent = user.nombre;
    if (btnLogout) btnLogout.onclick = () => userController.logout();

    renderDatosReserva();
    configurarInterfazSegunReglas();
}

/**
 * 2. RENDERIZADO DINÁMICO DE LOS DATOS TÉCNICOS
 */
function renderDatosReserva() {
    if (!reserva || !container) return;
    container.innerHTML = ''; 

    const crearFila = (label, value, isPrimary = false) => {
        const div = document.createElement('div');
        div.className = "flex justify-between items-center py-2 border-b border-slate-50 last:border-none";
        div.innerHTML = `
            <span class="text-[10px] font-black uppercase tracking-widest text-slate-400">${label}</span>
            <span class="${isPrimary ? 'font-black text-slate-900' : 'font-bold text-slate-600'} text-sm">${value}</span>
        `;
        return div;
    };

    // Datos principales de la reserva
    container.appendChild(crearFila("Vehículo", reserva.VehiculoNombre || reserva.MarcaModelo || "Modelo AutoZen", true));
    container.appendChild(crearFila("Fecha Recogida", formatearFecha(reserva.FechaInicio)));
    container.appendChild(crearFila("Fecha Devolución", formatearFecha(reserva.FechaFin)));
    container.appendChild(crearFila("Método de Pago", reserva.MetodoPago || reserva.metodo_pago || "No especificado"));

    // Bloque de Importe Total
    const totalDiv = document.createElement('div');
    totalDiv.className = "mt-6 pt-6 border-t border-slate-200 flex justify-between items-end";
    totalDiv.innerHTML = `
        <div class="flex flex-col">
            <span class="text-[10px] font-black uppercase tracking-tighter text-slate-400">Total a pagar</span>
            <span class="text-4xl font-black text-slate-900">${reserva.ImporteTotal || reserva.precio_total || '0.00'}€</span>
        </div>
        <i class="ri-bank-card-line text-3xl text-slate-200"></i>
    `;
    container.appendChild(totalDiv);
}

/**
 * 3. LÓGICA DE NEGOCIO: CONFIGURACIÓN DE BOTONES Y EDICIÓN
 */
function configurarInterfazSegunReglas() {
    const badge = document.getElementById('status-badge');
    const metodo = (reserva.MetodoPago || reserva.metodo_pago || "").toUpperCase();

    // ESCENARIO A: El usuario viene de "Mis Reservas" para consultar o editar
    if (esModoConsulta) {
        if (badge) {
            badge.textContent = "Confirmada";
            badge.className = "bg-green-100 text-green-700 text-[10px] font-black px-3 py-1.5 rounded-lg uppercase tracking-widest";
        }

        // Ocultamos el bloque de botones secundarios para evitar duplicidad
        if (contenedorAccionesSecundarias) {
            // Solo dejamos visible el botón de Cancelar dentro del bloque si es necesario, 
            // pero según tu instrucción, el botón principal debe ser Editar.
            btnEditarSecundario?.classList.add('hidden');
        }

        /**
         * REGLA DE EDICIÓN:
         * Solo se permite si el pago es en efectivo ("EN LOCAL" o "EFECTIVO").
         */
        const esPagoEditable = metodo.includes("LOCAL") || metodo.includes("EFECTIVO");

        if (btnFinalizar) {
            if (esPagoEditable) {
                // Transformamos el botón Confirmar en Editar
                btnFinalizar.innerHTML = `<i class="ri-edit-line mr-2"></i> Editar Reserva`;
                btnFinalizar.className = "w-full bg-marine text-white py-5 rounded-2xl font-black transition-all active:scale-95 shadow-xl flex items-center justify-center";
                btnFinalizar.onclick = () => ejecutarFlujoEdicion();
            } else {
                // Bloqueo por método de pago digital
                btnFinalizar.innerHTML = `<i class="ri-lock-line mr-2"></i> Edición no disponible`;
                btnFinalizar.classList.add('opacity-50', 'cursor-not-allowed');
                btnFinalizar.onclick = null;
                if (mensajeRestriccion) mensajeRestriccion.classList.remove('hidden');
            }
        }
    } 
    // ESCENARIO B: El usuario ya está en el proceso de confirmar una edición
    else if (esEdicion) {
        if (btnFinalizar) btnFinalizar.textContent = "Confirmar Cambios";
        if (badge) {
            badge.textContent = "Modo Edición";
            badge.className = "bg-amber-100 text-amber-700 text-[10px] font-black px-3 py-1.5 rounded-lg uppercase tracking-widest";
        }
    }
}

/**
 * 4. ACCIONES Y FLUJOS
 */

// Redirige a la pantalla de reservas con los datos precargados
function ejecutarFlujoEdicion() {
    sessionStorage.setItem('editandoReserva', 'true');
    // Mantenemos la reservaProvisional intacta para que reservas.js la lea
    window.location.href = 'reservas.html';
}

// Evento para el botón de Confirmar (solo activo en flujo de nueva reserva o confirmación de edición)
if (btnFinalizar && !esModoConsulta) {
    btnFinalizar.onclick = async () => {
        btnFinalizar.disabled = true;
        btnFinalizar.innerHTML = `<i class="ri-loader-4-line animate-spin"></i> Guardando...`;

        try {
            let resultado;
            if (esEdicion) {
                // Actualizamos reserva existente
                resultado = await reservasController.updateReservation(reserva);
            } else {
                // Confirmamos reserva nueva (ya creada en el paso anterior)
                resultado = { success: true };
            }

            if (resultado.success) {
                limpiarSesionYRedirigir('index.html?status=success');
            } else {
                alert("Error al procesar: " + resultado.message);
                btnFinalizar.disabled = false;
            }
        } catch (error) {
            console.error("Fallo en persistencia:", error);
            btnFinalizar.disabled = false;
        }
    };
}

// Botón editar secundario (por si el usuario lo usa antes de la unificación)
if (btnEditarSecundario) {
    btnEditarSecundario.onclick = () => ejecutarFlujoEdicion();
}

// Gestión del Modal de Cancelación
if (btnAbrirModal) btnAbrirModal.onclick = () => modal.classList.remove('hidden');
if (btnCerrarModal) btnCerrarModal.onclick = () => modal.classList.add('hidden');

if (btnConfirmarCancelar) {
    btnConfirmarCancelar.onclick = async () => {
        const id = reserva.ID || reserva.id;
        if (id) {
            const respuesta = await reservasController.repository.deleteReservation(id);
            if (respuesta.success) {
                limpiarSesionYRedirigir('index.html');
            } else {
                alert("No se pudo cancelar la reserva.");
            }
        } else {
            limpiarSesionYRedirigir('index.html');
        }
    };
}

/**
 * 5. UTILIDADES
 */
function formatearFecha(fecha) {
    if (!fecha) return '---';
    const p = fecha.split('-');
    return p.length === 3 ? `${p[2]}/${p[1]}/${p[0]}` : fecha;
}

function limpiarSesionYRedirigir(url) {
    sessionStorage.removeItem('reservaProvisional');
    sessionStorage.removeItem('editandoReserva');
    sessionStorage.removeItem('modoConsulta');
    sessionStorage.removeItem('selectedVehicleId');
    window.location.href = url;
}

// Cerrar modal al hacer clic fuera del recuadro blanco
window.onclick = (e) => {
    if (e.target === modal) modal.classList.add('hidden');
};

// Arrancar lógica al cargar el DOM
document.addEventListener('DOMContentLoaded', init);