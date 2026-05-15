/**
 * Ubicación: src/Infrastructure/UI/Admin/management_workers.js
 */
import { WorkerController } from '../../Controllers/WorkerController.js';

const workerController = new WorkerController();
let allWorkers = [];
let workerIdToDelete = null; 

export async function initWorkersManagement() {
    await loadWorkers();
    setupEventListeners();
}

/**
 * Carga los trabajadores desde la API y actualiza el contador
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
 * Renderiza la tabla de trabajadores con delegación de eventos preparada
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
                    <p class="text-xs text-slate-400">${w.email}</p>
                </div>
            </td>
            <td class="p-6 text-sm text-slate-500 font-medium">${w.dni || '---'}</td>
            <td class="p-6">
                <span class="role-badge">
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
 * Configuración de todos los escuchadores de eventos
 */
function setupEventListeners() {
    // Buscador en tiempo real
    document.getElementById('worker-search')?.addEventListener('input', (e) => {
        const term = e.target.value.toLowerCase();
        const filtered = allWorkers.filter(w => 
            `${w.nombre} ${w.apellidos} ${w.email} ${w.dni} ${w.rol}`.toLowerCase().includes(term)
        );
        renderTable(filtered);
    });

    // Control de Modal Añadir/Editar
    document.getElementById('btn-open-add-modal')?.addEventListener('click', () => openModal());
    ['btn-close-modal', 'btn-cancel-modal'].forEach(id => {
        document.getElementById(id)?.addEventListener('click', closeModal);
    });

    // Delegación de eventos para botones de acción en la tabla (Edit/Delete)
    document.getElementById('workers-table-body')?.addEventListener('click', (e) => {
        const editBtn = e.target.closest('.btn-edit');
        const deleteBtn = e.target.closest('.btn-delete');

        if (editBtn) openModal(editBtn.dataset.editId);
        if (deleteBtn) handleDelete(deleteBtn.dataset.deleteId, deleteBtn.dataset.name);
    });

    // Eventos del Modal de Confirmación de Eliminación
    document.getElementById('btn-cancel-delete')?.addEventListener('click', closeDeleteModal);
    document.getElementById('btn-confirm-delete')?.addEventListener('click', executeDeletion);

    // Lógica interna del formulario
    document.getElementById('w-rol')?.addEventListener('change', updateFilialOptions);
    document.getElementById('worker-form')?.addEventListener('submit', handleSave);
}

// --- LÓGICA DE FORMULARIO ---

function updateFilialOptions() {
    const rolSelect = document.getElementById('w-rol');
    const filialSelect = document.getElementById('w-id_filial');
    if (!rolSelect || !filialSelect) return;

    const selectedRol = rolSelect.value;
    const previousValue = filialSelect.dataset.pendingValue || filialSelect.value;

    filialSelect.innerHTML = '';

    if (selectedRol === 'administrador') {
        const option = document.createElement('option');
        option.value = "";
        option.textContent = "Sede Central";
        option.className = "bg-white text-slate-700 p-4";
        filialSelect.appendChild(option);
        filialSelect.value = "";
        
        filialSelect.classList.add('bg-slate-100', 'cursor-not-allowed', 'opacity-60');
        filialSelect.style.pointerEvents = 'none';
    } else {
        filialSelect.classList.remove('bg-slate-100', 'cursor-not-allowed', 'opacity-60');
        filialSelect.style.pointerEvents = 'auto';
        
        const filiales = [
            { id: "1", nombre: "Filial Madrid" },
            { id: "2", nombre: "Filial Barcelona" },
            { id: "3", nombre: "Filial Sevilla" }
        ];

        filiales.forEach(f => {
            const option = document.createElement('option');
            option.value = f.id;
            option.textContent = f.nombre;
            option.className = "bg-white text-slate-700 p-4";
            filialSelect.appendChild(option);
        });

        if (previousValue && previousValue !== "") {
            filialSelect.value = previousValue;
        }
    }
    delete filialSelect.dataset.pendingValue;
}

function openModal(id = null) {
    const modal = document.getElementById('worker-modal');
    const form = document.getElementById('worker-form');
    const title = document.getElementById('modal-title');
    const filialSelect = document.getElementById('w-id_filial');
    
    form.reset();
    document.getElementById('w-id').value = "";
    form.querySelectorAll('input').forEach(i => i.classList.remove('ring-2', 'ring-red-500', 'border-red-500'));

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
            document.getElementById('w-password').placeholder = "Dejar en blanco para mantener actual";
        }
    } else {
        title.textContent = "Añadir Trabajador";
        document.getElementById('w-password').placeholder = "••••••••";
    }
    
    updateFilialOptions();
    modal.classList.remove('hidden');
}

function closeModal() {
    document.getElementById('worker-modal').classList.add('hidden');
}

// --- PERSISTENCIA DE DATOS ---

async function handleSave(e) {
    e.preventDefault();
    const form = e.target;
    
    const dniInput = document.getElementById('w-dni');
    const emailInput = document.getElementById('w-email');
    const dniValue = dniInput.value.trim().toUpperCase();
    const emailValue = emailInput.value.trim().toLowerCase();
    
    const dniRegex = /^[0-9]{8}[A-Z]$/;
    const emailValido = emailValue.endsWith('@gmail.com');

    let hasError = false;

    if (!dniRegex.test(dniValue)) {
        dniInput.classList.add('ring-2', 'ring-red-500', 'border-red-500');
        hasError = true;
    } else {
        dniInput.classList.remove('ring-2', 'ring-red-500', 'border-red-500');
    }

    if (!emailValido) {
        emailInput.classList.add('ring-2', 'ring-red-500', 'border-red-500');
        hasError = true;
    } else {
        emailInput.classList.remove('ring-2', 'ring-red-500', 'border-red-500');
    }

    if (hasError) {
        showStatusFeedback("Datos inválidos, revise el formulario", "error");
        return; 
    }

    const formData = new FormData(form);
    if (document.getElementById('w-rol').value === 'administrador') {
        formData.set('id_filial', "");
    }

    const id = formData.get('id');
    const currentUser = JSON.parse(sessionStorage.getItem('user'));
    formData.append('rol_solicitante', currentUser.rol);
    formData.set('dni', dniValue);

    try {
        let result = (id && id !== "") 
            ? await workerController.updateWorker(formData) 
            : await workerController.addWorker(formData);

        if (result.success) {
            showStatusFeedback("Cambios guardados con éxito", "success");
            closeModal();
            form.reset();
            await loadWorkers();
        } else {
            showStatusFeedback(result.message || "Error al procesar la solicitud", "error");
        }
    } catch (error) {
        showStatusFeedback("Error de servidor", "error");
    }
}

// --- ELIMINACIÓN ---

function handleDelete(id, name) {
    workerIdToDelete = id;
    const nameEl = document.getElementById('delete-worker-name');
    if (nameEl) nameEl.textContent = name;
    
    const deleteModal = document.getElementById('delete-confirm-modal');
    if (deleteModal) deleteModal.classList.remove('hidden');
}

function closeDeleteModal() {
    document.getElementById('delete-confirm-modal').classList.add('hidden');
    workerIdToDelete = null;
}

async function executeDeletion() {
    if (!workerIdToDelete) return;

    try {
        const result = await workerController.deleteWorker(workerIdToDelete);
        if (result.success) {
            showStatusFeedback("Trabajador eliminado con éxito", "success");
            await loadWorkers();
        } else {
            showStatusFeedback(result.message || "No se pudo eliminar", "error");
        }
    } catch (error) {
        showStatusFeedback("Error de conexión al eliminar", "error");
    } finally {
        closeDeleteModal();
    }
}

// --- SISTEMA DE FEEDBACK (TOAST) ---

function showStatusFeedback(message, type) {
    const msgContainer = document.getElementById('profile-message');
    if (msgContainer) {
        msgContainer.textContent = message;
        msgContainer.className = `fixed bottom-5 right-5 px-6 py-3 rounded-2xl text-white font-bold shadow-2xl transition-all duration-300 z-[300] ${
            type === 'success' ? 'bg-green-500' : 'bg-red-500'
        }`;
        msgContainer.classList.remove('hidden');
        setTimeout(() => msgContainer.classList.add('hidden'), 4000);
    } else {
        alert(message);
    }
}