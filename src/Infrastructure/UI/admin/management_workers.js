/**
 * Ubicación: src/Infrastructure/UI/Admin/management_workers.js
 */
import { WorkerController } from '../../Controllers/WorkerController.js';
import { FilialController } from '../../Controllers/FilialController.js';

const workerController = new WorkerController();
const filialController = new FilialController();

let allWorkers = [];
let workerIdToDelete = null; 

/**
 * Punto de entrada principal
 */
export async function initWorkersManagement() {
    await loadWorkers();
    setupEventListeners();
}

/**
 * Carga los trabajadores desde la API
 */
async function loadWorkers() {
    try {
        const result = await workerController.getAllWorkers();
        allWorkers = Array.isArray(result) ? result : [];
        renderTable(allWorkers);
        
        const countEl = document.getElementById('worker-count');
        if (countEl) countEl.textContent = `${allWorkers.length} trabajadores registrados`;
    } catch (error) {
        console.error("Error al cargar trabajadores:", error);
        showStatusFeedback("No se pudieron cargar los trabajadores", "error");
    }
}

/**
 * Renderiza la tabla de trabajadores
 */
function renderTable(workers) {
    const tbody = document.getElementById('workers-table-body');
    if (!tbody) return;

    if (workers.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" class="p-10 text-center text-slate-400 italic">No se encontraron trabajadores</td></tr>`;
        return;
    }

    tbody.innerHTML = workers.map(w => `
        <tr class="border-b border-slate-50 hover:bg-indigo-50/30 transition-colors group">
            <td class="p-6 text-center">
                <div class="w-10 h-10 mx-auto rounded-xl bg-pastel-blue text-indigo-600 flex items-center justify-center font-bold shadow-sm">
                    ${w.nombre ? w.nombre.charAt(0).toUpperCase() : '?'}
                </div>
            </td>
            <td class="p-6">
                <div>
                    <p class="font-bold text-slate-800">${w.nombre} ${w.apellidos}</p>
                    <p class="text-[11px] text-slate-400">${w.email}</p>
                </div>
            </td>
            <td class="p-6 text-sm text-slate-500 font-medium">${w.dni || '---'}</td>
            <td class="p-6">
                <span class="px-3 py-1 bg-slate-100 text-slate-600 text-[10px] font-bold rounded-lg uppercase tracking-wider">
                    ${w.rol.replace('_', ' ')}
                </span>
            </td>
            <td class="p-6 text-sm text-slate-500">${w.filial_nombre || 'Sede Central'}</td>
            <td class="p-6">
                <div class="flex justify-center gap-2">
                    <button data-edit-id="${w.id}" class="btn-edit p-2 text-slate-400 hover:text-indigo-600 hover:bg-white rounded-lg shadow-sm transition-all" title="Editar">
                        <i class="ri-pencil-line text-lg pointer-events-none"></i>
                    </button>
                    <button data-delete-id="${w.id}" data-name="${w.nombre}" class="btn-delete p-2 text-slate-400 hover:text-red-500 hover:bg-white rounded-lg shadow-sm transition-all" title="Eliminar">
                        <i class="ri-delete-bin-line text-lg pointer-events-none"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

/**
 * Configuración de eventos
 */
function setupEventListeners() {
    // Buscador
    document.getElementById('worker-search')?.addEventListener('input', (e) => {
        const term = e.target.value.toLowerCase();
        const filtered = allWorkers.filter(w => 
            `${w.nombre} ${w.apellidos} ${w.email} ${w.dni} ${w.rol}`.toLowerCase().includes(term)
        );
        renderTable(filtered);
    });

    // Abrir modal añadir
    document.getElementById('btn-open-add-modal')?.addEventListener('click', () => openModal());

    // Cerrar modales
    ['btn-close-modal', 'btn-cancel-modal', 'btn-cancel-delete'].forEach(id => {
        document.getElementById(id)?.addEventListener('click', closeModal);
    });

    // Delegación de eventos en tabla
    document.getElementById('workers-table-body')?.addEventListener('click', (e) => {
        const editBtn = e.target.closest('.btn-edit');
        const deleteBtn = e.target.closest('.btn-delete');

        if (editBtn) openModal(editBtn.dataset.editId);
        if (deleteBtn) handleDelete(deleteBtn.dataset.deleteId, deleteBtn.dataset.name);
    });

    // Confirmación de eliminación
    document.getElementById('btn-confirm-delete')?.addEventListener('click', executeDeletion);

    // Cambio de rol -> Carga de filiales
    document.getElementById('w-rol')?.addEventListener('change', async () => {
        await updateFilialOptions();
    });
    
    // Formulario
    const form = document.getElementById('worker-form');
    if (form) {
        form.addEventListener('submit', handleSave);
    }
}

/**
 * Lógica de filtrado de sedes DINÁMICA
 */
async function updateFilialOptions() {
    const rolSelect = document.getElementById('w-rol');
    const filialSelect = document.getElementById('w-id_filial');
    if (!rolSelect || !filialSelect) return;

    const selectedRol = rolSelect.value;
    const previousValue = filialSelect.dataset.pendingValue || filialSelect.value;

    filialSelect.innerHTML = '<option value="">Cargando...</option>';

    if (selectedRol === 'administrador') {
        const option = document.createElement('option');
        option.value = "";
        option.textContent = "Sede Central";
        filialSelect.innerHTML = '';
        filialSelect.appendChild(option);
        filialSelect.value = "";
        filialSelect.classList.add('bg-slate-100', 'cursor-not-allowed', 'opacity-60');
        filialSelect.setAttribute('disabled', 'true');
    } else {
        filialSelect.classList.remove('bg-slate-100', 'cursor-not-allowed', 'opacity-60');
        filialSelect.removeAttribute('disabled');
        
        try {
            const filiales = await filialController.getAllFiliales();
            filialSelect.innerHTML = '';

            if (filiales && filiales.length > 0) {
                filiales.forEach(f => {
                    const option = document.createElement('option');
                    option.value = f.ID !== undefined ? f.ID : f.id;
                    option.textContent = f.Nombre || f.nombre || f.Ciudad || f.ciudad;
                    filialSelect.appendChild(option);
                });
            } else {
                filialSelect.innerHTML = '<option value="">No hay sedes disponibles</option>';
            }

            if (previousValue) {
                filialSelect.value = previousValue;
            }
        } catch (error) {
            console.error("Error al poblar select de filiales:", error);
            filialSelect.innerHTML = '<option value="">Error al cargar sedes</option>';
        }
    }
    delete filialSelect.dataset.pendingValue;
}

/**
 * Apertura de modal
 */
async function openModal(id = null) {
    const modal = document.getElementById('worker-modal');
    const form = document.getElementById('worker-form');
    const title = document.getElementById('modal-title');
    const filialSelect = document.getElementById('w-id_filial');
    const emailInput = document.getElementById('w-email');
    
    if (!modal || !form) return;

    form.reset();
    document.getElementById('w-id').value = "";
    document.body.classList.add('modal-open');

    // Forzamos visualmente el formato de sugerencia en el placeholder del email
    if (emailInput) {
        emailInput.placeholder = "example@empresa.com";
    }

    if (id) {
        title.textContent = "Editar Trabajador";
        const worker = allWorkers.find(w => w.id == id);
        if (worker) {
            document.getElementById('w-id').value = worker.id;
            document.getElementById('w-nombre').value = worker.nombre;
            document.getElementById('w-apellidos').value = worker.apellidos;
            document.getElementById('w-email').value = worker.email;
            document.getElementById('w-dni').value = worker.dni || "";
            document.getElementById('w-rol').value = worker.rol;
            filialSelect.dataset.pendingValue = worker.id_filial || "";
            document.getElementById('w-password').placeholder = "Dejar en blanco para no cambiar";
        }
    } else {
        title.textContent = "Añadir Trabajador";
        document.getElementById('w-password').placeholder = "••••••••";
    }
    
    await updateFilialOptions();
    modal.classList.remove('hidden');
}

/**
 * Cierre de modal
 */
function closeModal() {
    document.getElementById('worker-modal')?.classList.add('hidden');
    document.getElementById('delete-confirm-modal')?.classList.add('hidden');
    document.body.classList.remove('modal-open');
    workerIdToDelete = null;
}

/**
 * Guardar datos
 */
async function handleSave(e) {
    e.preventDefault();
    const form = e.target;
    
    const dniInput = document.getElementById('w-dni');
    const rolInput = document.getElementById('w-rol');
    const emailInput = document.getElementById('w-email');
    const filialSelect = document.getElementById('w-id_filial');
    
    if (!dniInput || !rolInput || !emailInput) return;
    
    const dniValue = dniInput.value.trim().toUpperCase();
    const rolValue = rolInput.value;
    const emailValue = emailInput.value.trim().toLowerCase();
    
    // 1. Validar DNI en cliente
    const dniRegex = /^[0-9]{8}[A-Z]$/;
    if (!dniRegex.test(dniValue)) {
        showStatusFeedback("DNI inválido (12345678Z)", "error");
        return;
    }

    // 2. CORRECCIÓN: Validar de forma estricta que termine en @empresa.com en cliente
    if (!emailValue.endsWith('@empresa.com')) {
        showStatusFeedback("El email debe terminar en @empresa.com", "error");
        return;
    }

    const formData = new FormData(form);
    const id = formData.get('id');
    const currentUser = JSON.parse(sessionStorage.getItem('user'));

    // Sincronizar campos del DOM
    formData.set('rol', rolValue);
    formData.set('email', emailValue);
    formData.set('dni', dniValue);
    
    if (rolValue === 'administrador') {
        formData.set('id_filial', "");
    } else if (filialSelect) {
        formData.set('id_filial', filialSelect.value);
    }
    
    formData.append('rol_solicitante', currentUser?.rol || 'administrador');

    try {
        let result = (id && id !== "") 
            ? await workerController.updateWorker(formData) 
            : await workerController.addWorker(formData);

        if (result.success) {
            showStatusFeedback("Operación exitosa", "success");
            closeModal();
            await loadWorkers();
        } else {
            showStatusFeedback(result.message || "Error en la operación", "error");
        }
    } catch (error) {
        console.error("Error de red o de parseo:", error);
        showStatusFeedback("Error de conexión con el servidor", "error");
    }
}

/**
 * Lógica de borrado
 */
function handleDelete(id, name) {
    workerIdToDelete = id;
    const nameEl = document.getElementById('delete-worker-name');
    if (nameEl) nameEl.textContent = name;
    
    const deleteModal = document.getElementById('delete-confirm-modal');
    if (deleteModal) {
        document.body.classList.add('modal-open');
        deleteModal.classList.remove('hidden');
    }
}

async function executeDeletion() {
    if (!workerIdToDelete) return;
    try {
        const result = await workerController.deleteWorker(workerIdToDelete);
        if (result.success) {
            showStatusFeedback("Eliminado con éxito", "success");
            await loadWorkers();
        } else {
            showStatusFeedback("Error al eliminar", "error");
        }
    } catch (error) {
        showStatusFeedback("Error de servidor", "error");
    } finally {
        closeModal();
    }
}

/**
 * Toast Notifications
 */
function showStatusFeedback(message, type) {
    const msgContainer = document.getElementById('profile-message');
    if (msgContainer) {
        msgContainer.textContent = message;
        msgContainer.className = `fixed bottom-8 right-8 px-8 py-4 rounded-2xl text-white font-bold shadow-2xl transition-all duration-300 z-[10000] ${
            type === 'success' ? 'bg-emerald-500' : 'bg-rose-500'
        }`;
        msgContainer.classList.remove('hidden');
        setTimeout(() => msgContainer.classList.add('hidden'), 3500);
    }
}