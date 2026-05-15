/**
 * Ubicación: src/Infrastructure/UI/Admin/management_reservas.js
 * Descripción: Controlador dinámico para la visualización y cancelación de reservas activas por filial.
 */
import { ReservasController } from '../../Controllers/ReservasController.js';
import { FilialController } from '../../Controllers/FilialController.js';

const reservasController = new ReservasController();
const filialController = new FilialController();

export async function initManagementReservas() {
    console.log("Iniciando panel de gestión de reservas...");

    // --- Elementos del DOM ---
    const grid = document.getElementById('reservas-grid');
    const selectFilial = document.getElementById('filter-reserva-filial');
    const searchInput = document.getElementById('reserva-search');
    const deleteModal = document.getElementById('reserva-delete-modal');

    // --- Estado Interno ---
    let currentReservas = [];
    let idReservaToDelete = null;

    // Obtener los datos del trabajador logueado para validar su rol/filial
    const userData = JSON.parse(sessionStorage.getItem('user'));

    /**
     * Configura y llena el selector de filiales respetando restricciones de rol
     */
    const setupFilialSelector = async () => {
        if (!selectFilial) return;

        try {
            const filiales = await filialController.getAllFiliales();
            if (!filiales || !Array.isArray(filiales)) return;

            selectFilial.innerHTML = filiales.map(f => 
                `<option value="${f.ID}">${f.Nombre} (${f.Ciudad})</option>`
            ).join('');

            // Restricción estricta de jerarquía AutoZen:
            if (userData && userData.rol === 'administrador_filial' && userData.id_filial) {
                selectFilial.value = userData.id_filial;
                selectFilial.disabled = true;
                selectFilial.classList.add('opacity-75', 'cursor-not-allowed');
            } else {
                selectFilial.disabled = false;
            }
        } catch (error) {
            console.error("Error cargando selectores en reservas:", error);
        }
    };

    /**
     * Carga las reservas del backend basándose en la filial seleccionada
     */
    const loadReservas = async () => {
        if (!selectFilial || !selectFilial.value) return;
        
        const idFilial = selectFilial.value;
        grid.innerHTML = `
            <div class="col-span-full flex flex-col items-center justify-center py-20 opacity-40">
                <i class="ri-loader-4-line text-5xl animate-spin text-indigo-600"></i>
                <p class="mt-4 font-bold text-xs uppercase tracking-widest text-slate-500">Sincronizando flujo de reservas...</p>
            </div>`;

        const result = await reservasController.getReservationsByFilial(idFilial);
        
        if (result.success) {
            currentReservas = result.reservas || [];
            renderReservas(currentReservas);
        } else {
            grid.innerHTML = `
                <div class="col-span-full py-20 text-center text-red-500 font-bold">
                    <i class="ri-error-warning-line text-5xl mb-2 inline-block"></i>
                    <p class="text-xs uppercase tracking-widest">${result.message || 'Error al conectar'}</p>
                </div>`;
        }
    };

    /**
     * Filtra las reservas en memoria según el criterio de búsqueda
     */
    const applyFilters = () => {
        const query = searchInput ? searchInput.value.toLowerCase().trim() : '';
        
        const filtered = currentReservas.filter(item => {
            const matchCoche = `${item.vehiculo.marca} ${item.vehiculo.modelo}`.toLowerCase().includes(query);
            const matchCliente = `${item.usuario.nombre} ${item.usuario.apellidos} ${item.usuario.email}`.toLowerCase().includes(query);
            return matchCoche || matchCliente;
        });

        renderReservas(filtered);
    };

    /**
     * Renderiza las tarjetas mapeando de forma exacta la respuesta de la Base de Datos
     */
    const renderReservas = (lista) => {
        if (!grid) return;

        if (lista.length === 0) {
            grid.innerHTML = `
                <div class="col-span-full py-20 text-center animate-fade-in">
                    <i class="ri-calendar-todo-line text-6xl text-slate-200"></i>
                    <p class="text-slate-400 font-bold mt-4 uppercase tracking-widest text-xs">No se registran reservas activas</p>
                </div>`;
            const countLabel = document.getElementById('reserva-count');
            if (countLabel) countLabel.textContent = "0 reservas activas";
            return;
        }

        grid.innerHTML = lista.map(item => {
            const r = item.reserva;
            const v = item.vehiculo;
            const u = item.usuario;

            // 1. Buscamos cualquier campo del vehículo que almacene la cadena de la imagen
            let stringRutaOriginal = v.imagenRuta || v.imagen_ruta || v.imagenUrl || v.imagen_url || v.imagen || '';
            let nombreArchivoFinal = '';

            if (stringRutaOriginal) {
                // 2. CORRECCIÓN CRÍTICA: Extraemos únicamente el nombre del archivo (ej. 'ford_focus.jpg') 
                // eliminando cualquier prefijo de URL o subcarpetas que venga guardado en la base de datos
                nombreArchivoFinal = stringRutaOriginal.substring(stringRutaOriginal.lastIndexOf('/') + 1);
            }

            // 3. Si no se detecta ningún archivo válido, asignamos uno genérico por si acaso
            if (!nombreArchivoFinal) {
                nombreArchivoFinal = 'default_vehicle.jpg';
            }
            
            // 4. Construimos la URL absoluta limpia dirigida a la carpeta pública de tu XAMPP
            const finalImg = `/AutoZenWeb/AutoZenWeb/public/vehicles_images/${nombreArchivoFinal}`;

            const fInicio = new Date(r.fecha_inicio).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' });
            const fFin = new Date(r.fecha_fin).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' });

            return `
                <div class="reserva-card animate-fade-in flex flex-col justify-between relative bg-white p-6 rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-100/50">
                    
                    <div class="reserva-actions absolute top-4 right-4 z-10">
                        <button onclick="openDeleteReservaModal(${r.id})" class="text-rose-500 hover:text-rose-700 transition-colors p-1" title="Cancelar Reserva">
                            <i class="ri-close-circle-line text-2xl"></i>
                        </button>
                    </div>

                    <div>
                        <div class="w-full h-44 bg-slate-50 rounded-2xl mb-4 overflow-hidden flex items-center justify-center p-4 border border-slate-100">
                            <img src="${finalImg}" alt="${v.marca || 'Vehículo'}" class="max-w-full max-h-full object-contain" 
                                 onerror="this.onerror=null; this.src='/AutoZenWeb/AutoZenWeb/public/vehicles_images/citroen_berlingo.jpg';">
                        </div>
                        
                        <div class="mb-4">
                            <h4 class="text-xl font-black text-slate-800 tracking-tight leading-none">${v.marca || ''} ${v.modelo || ''}</h4>
                            <span class="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1 inline-block">Código Vehículo: #${v.id || 'N/A'}</span>
                        </div>

                        <div class="p-4 bg-slate-50/50 rounded-2xl space-y-2 mb-4 border border-slate-100">
                            <div class="flex items-center gap-2 text-xs text-slate-600">
                                <i class="ri-calendar-check-line text-indigo-500 text-base"></i>
                                <span>Recogida: <span class="text-slate-800 font-bold">${fInicio} - ${(r.hora_inicio || '').substring(0,5)}</span></span>
                            </div>
                            <div class="flex items-center gap-2 text-xs text-slate-600">
                                <i class="ri-calendar-close-line text-rose-500 text-base"></i>
                                <span>Devolución: <span class="text-slate-800 font-bold">${fFin} - ${(r.hora_fin || '').substring(0,5)}</span></span>
                            </div>
                        </div>

                        <div class="space-y-1 text-xs p-1">
                            <p class="text-[10px] font-black text-indigo-500 uppercase tracking-wider mb-1">Datos del Cliente</p>
                            <div class="font-bold text-slate-800 text-sm">${u.nombre || ''} ${u.apellidos || ''}</div>
                            <div class="text-slate-500 flex items-center gap-1.5"><i class="ri-mail-line"></i> ${u.email || ''}</div>
                            <div class="text-slate-500 flex items-center gap-1.5"><i class="ri-phone-line"></i> ${u.telefono || 'Sin teléfono'}</div>
                        </div>
                    </div>

                    <div class="mt-5 pt-3 border-t border-slate-100 flex justify-between items-center text-slate-400 text-[10px] uppercase tracking-wider font-bold">
                        <span>Reserva <span class="text-indigo-600 font-black">#${r.id}</span></span>
                        <span class="bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded-md font-black">Confirmada</span>
                    </div>
                </div>
            `;
        }).join('');

        const countLabel = document.getElementById('reserva-count');
        if (countLabel) countLabel.textContent = `${lista.length} reservas activas en esta filial`;
    };

    // --- Control de Modales ---
    window.openDeleteReservaModal = (id) => {
        idReservaToDelete = id;
        if (deleteModal) {
            deleteModal.style.setProperty('display', 'flex', 'important');
            deleteModal.classList.add('active');
            document.body.classList.add('modal-open');
        }
    };

    const closeDeleteModal = () => {
        if (deleteModal) {
            deleteModal.style.setProperty('display', 'none', 'important');
            deleteModal.classList.remove('active');
        }
        document.body.classList.remove('modal-open');
        idReservaToDelete = null;
    };

    // --- Asignación de Eventos ---
    selectFilial?.addEventListener('change', loadReservas);
    searchInput?.addEventListener('input', applyFilters);
    document.getElementById('btn-cancel-r-delete')?.addEventListener('click', closeDeleteModal);

    document.getElementById('btn-confirm-r-delete')?.addEventListener('click', async () => {
        if (!idReservaToDelete) return;

        const result = await reservasController.deleteReservation(idReservaToDelete);
        if (result.success) {
            closeDeleteModal();
            await loadReservas();
        } else {
            alert("Error al intentar dar de baja la reserva: " + (result.error || result.message));
        }
    });

    // --- Orquestación Inicial ---
    await setupFilialSelector();
    await loadReservas();
}