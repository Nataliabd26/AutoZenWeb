/**
 * Ubicación: src/Infrastructure/UI/Admin/management_filiales.js
 * Descripción: Lógica para la gestión dinámica del CRUD de Filiales en el panel de control.
 */
import { FilialController } from '../../Controllers/FilialController.js';

const filialController = new FilialController();

export async function initManagementFiliales() {
    console.log("Iniciando gestión de filiales...");

    // --- Elementos del DOM ---
    const grid = document.getElementById('filiales-grid');
    const form = document.getElementById('filial-form');
    const modal = document.getElementById('filial-modal');
    const deleteModal = document.getElementById('filial-delete-modal');
    
    const btnOpen = document.getElementById('btn-open-filial-modal');
    const searchInput = document.getElementById('filial-search');
    const ciudadInput = document.getElementById('f-ciudad');

    // --- Estado interno ---
    let allFiliales = [];
    let filialIdToDelete = null;

    /**
     * Control de visibilidad de modales
     */
    const openM = (targetModal) => {
        if (!targetModal) return;
        targetModal.classList.add('active');
        document.body.classList.add('modal-open');
    };

    const closeM = () => {
        if (modal) modal.classList.remove('active');
        if (deleteModal) deleteModal.classList.remove('active');
        document.body.classList.remove('modal-open');
    };

    /**
     * 1. Carga de Filiales desde el Servidor
     */
    const loadFiliales = async () => {
        allFiliales = await filialController.getAllFiliales();
        renderFiliales(allFiliales);
    };

    /**
     * 2. Filtrado en tiempo real
     */
    const applyFilters = () => {
        const query = searchInput ? searchInput.value.toLowerCase().trim() : '';
        const filtered = allFiliales.filter(f => 
            f.Nombre.toLowerCase().includes(query) || 
            f.Ciudad.toLowerCase().includes(query)
        );
        renderFiliales(filtered);
    };

    /**
     * 3. Renderizado de Tarjetas de Filiales (Sincronizado con management_filiales.css)
     */
    const renderFiliales = (filiales) => {
        if (!grid) return;

        if (filiales.length === 0) {
            grid.innerHTML = `
                <div class="col-span-full py-20 text-center animate-fade-in">
                    <i class="ri-map-pin-user-line text-6xl text-slate-200"></i>
                    <p class="text-slate-400 font-bold mt-4 uppercase tracking-widest">No se encontraron sedes</p>
                </div>`;
            return;
        }

        grid.innerHTML = filiales.map(f => `
            <div class="filial-card animate-fade-in">
                
                <div class="filial-actions">
                    <button onclick="editFilial(${f.ID})" class="btn-action-filial edit" title="Editar Filial">
                        <i class="ri-edit-2-line"></i>
                    </button>
                    <button onclick="deleteFilial(${f.ID})" class="btn-action-filial delete" title="Eliminar Filial">
                        <i class="ri-delete-bin-6-line"></i>
                    </button>
                </div>

                <div class="mb-5 flex items-start gap-4">
                    <div class="filial-icon-wrapper">
                        <i class="ri-map-pin-2-line"></i>
                    </div>
                    <div>
                        <h4 class="text-xl font-black text-slate-800 tracking-tight">${f.Nombre}</h4>
                        <span class="text-[10px] font-black text-indigo-500 uppercase tracking-widest bg-indigo-50 px-3 py-0.5 rounded-full inline-block mt-1">${f.Ciudad}</span>
                    </div>
                </div>

                <div class="space-y-3 my-4 flex-grow">
                    <div class="filial-info-item">
                        <i class="ri-road-map-line"></i>
                        <span>${f.Direccion}</span>
                    </div>
                    <div class="filial-info-item">
                        <i class="ri-phone-line"></i>
                        <span>${f.Telefono || 'Sin teléfono'}</span>
                    </div>
                    <div class="filial-info-item">
                        <i class="ri-user-star-line"></i>
                        <span>Encargado: <span class="text-slate-800 font-bold">${f.Encargado || 'No asignado'}</span></span>
                    </div>
                </div>

                <div class="mt-auto pt-4 border-t border-slate-50 flex justify-between items-center text-slate-400 text-[10px] uppercase tracking-wider font-bold">
                    <span>AutoZen Fleet</span>
                    <i class="ri-checkbox-circle-line text-emerald-500 text-base"></i>
                </div>
            </div>
        `).join('');

        const countLabel = document.getElementById('filial-count');
        if (countLabel) countLabel.textContent = `${filiales.length} sedes registradas`;
    };

    /**
     * 4. Asignación de Eventos Locales
     */
    searchInput?.addEventListener('input', applyFilters);

    // Limpia en tiempo real cualquier número introducido en la ciudad
    ciudadInput?.addEventListener('input', (e) => {
        e.target.value = e.target.value.replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑ ]/g, '');
    });

    if (btnOpen) {
        btnOpen.onclick = () => {
            if (form) form.reset();
            const idField = document.getElementById('f-id');
            if (idField) idField.value = '';
            document.getElementById('f-modal-title').textContent = 'Registrar Filial';
            openM(modal);
        };
    }

    document.getElementById('btn-close-f-modal')?.addEventListener('click', closeM);
    document.getElementById('btn-cancel-f-modal')?.addEventListener('click', closeM);
    document.getElementById('btn-cancel-f-delete')?.addEventListener('click', closeM);

    /**
     * 5. Formulario de Guardado / Modificación
     */
    if (form) {
        form.onsubmit = async (e) => {
            e.preventDefault();

            const id = document.getElementById('f-id').value;
            const data = {
                nombre: document.getElementById('f-nombre').value.trim(),
                direccion: document.getElementById('f-direccion').value.trim(),
                ciudad: document.getElementById('f-ciudad').value.trim(),
                telefono: document.getElementById('f-telefono').value.trim()
            };

            // Validar que la ciudad contenga únicamente letras y espacios
            const ciudadRegex = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ ]+$/;
            if (!ciudadRegex.test(data.ciudad)) {
                alert("La ciudad solo puede contener letras y espacios.");
                return;
            }

            // CORRECCIÓN ESTRICTA: Validar que tenga exactamente 9 números y empiece obligatoriamente por 9
            const telefonoRegex = /^9\d{8}$/;
            if (!telefonoRegex.test(data.telefono)) {
                alert("El teléfono debe tener exactamente 9 dígitos y comenzar por 9.");
                return;
            }

            let result;
            if (id && id.trim() !== "") {
                // Es Edición -> Enviamos FormData vía POST
                const fd = new FormData();
                fd.append('id', id);
                fd.append('nombre', data.nombre);
                fd.append('direccion', data.direccion);
                fd.append('ciudad', data.ciudad);
                fd.append('telefono', data.telefono);
                result = await filialController.editFilial(fd);
            } else {
                // Es Creación -> Enviamos vía GET
                result = await filialController.addFilial(data);
            }

            if (result.success) {
                closeM();
                form.reset();
                allFiliales = [];
                await loadFiliales();
                alert(result.message || "Operación realizada correctamente");
            } else {
                alert("Error: " + result.message);
            }
        };
    }

    /**
     * 6. Funciones globales de tarjeta (mapeadas en el objeto window)
     */
    window.editFilial = (id) => {
        const target = allFiliales.find(f => f.ID == id);
        if (target && form) {
            document.getElementById('f-id').value = target.ID;
            document.getElementById('f-modal-title').textContent = 'Editar Filial';
            
            document.getElementById('f-nombre').value = target.Nombre;
            document.getElementById('f-direccion').value = target.Direccion;
            document.getElementById('f-ciudad').value = target.Ciudad;
            document.getElementById('f-telefono').value = target.Telefono || '';
            
            openM(modal);
        }
    };

    window.deleteFilial = (id) => {
        filialIdToDelete = id;
        openM(deleteModal);
    };

    // Confirmación de borrado
    document.getElementById('btn-confirm-f-delete')?.addEventListener('click', async () => {
        if (!filialIdToDelete) return;
        
        const result = await filialController.deleteFilial(filialIdToDelete);
        if (result.success) {
            closeM();
            allFiliales = [];
            await loadFiliales();
        } else {
            alert("Error: " + result.message);
        }
    });

    // Carga inicial al pintar la sección
    await loadFiliales();
}