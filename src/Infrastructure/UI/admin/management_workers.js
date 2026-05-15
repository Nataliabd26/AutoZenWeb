/**
 * Ubicación: src/Infrastructure/UI/Admin/management_workers.js
 */
import { WorkerController } from '../../Controllers/WorkerController.js';

const workerController = new WorkerController();
let allWorkers = [];

export async function initWorkersManagement() {
    await loadWorkers();
    setupEventListeners();
}

/**
 * Carga los trabajadores desde la API y actualiza el contador
 */
async function loadWorkers() {
    const result = await workerController.getAllWorkers();
    allWorkers = Array.isArray(result) ? result : [];
    renderTable(allWorkers);
    
    const countEl = document.getElementById('worker-count');
    if (countEl) countEl.textContent = `${allWorkers.length} trabajadores registrados`;
}

/**
 * Renderiza las filas de la tabla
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
                <span class="px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider 
                    ${w.rol.includes('admin') ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-100 text-slate-600'}">
                    ${w.rol.replace('_', ' ')}
                </span>
            </td>
            <td class="p-6 text-sm text-slate-500">${w.filial_nombre || 'Sede Central'}</td>
            <td class="p-6">
                <div class="flex justify-center gap-2">
                    <button data-edit-id="${w.id}" class="btn-edit p-2 text-slate-400 hover:text-indigo-600 hover:bg-white rounded-lg shadow-sm transition-all" title="Editar">
                        <i class="ri-pencil-line text-lg"></i>
                    </button>
                    <button data-delete-id="${w.id}" data-name="${w.nombre}" class="btn-delete p-2 text-slate-400 hover:text-red-500 hover:bg-white rounded-lg shadow-sm transition-all" title="Eliminar">
                        <i class="ri-delete-bin-line text-lg"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

/**
 * Configura los escuchadores de eventos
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

    // Abrir modal
    document.getElementById('btn-open-add-modal')?.addEventListener('click', () => openModal());

    // Cerrar modal
    ['btn-close-modal', 'btn-cancel-modal'].forEach(id => {
        document.getElementById(id)?.addEventListener('click', closeModal);
    });

    // Eventos de tabla (Editar/Eliminar)
    document.getElementById('workers-table-body')?.addEventListener('click', (e) => {
        const editBtn = e.target.closest('.btn-edit');
        const deleteBtn = e.target.closest('.btn-delete');

        if (editBtn) openModal(editBtn.dataset.editId);
        if (deleteBtn) handleDelete(deleteBtn.dataset.deleteId, deleteBtn.dataset.name);
    });

    // Detectar cambio de rol para filtrar filiales (Lógica nueva)
    document.getElementById('w-rol')?.addEventListener('change', updateFilialOptions);

    // Envío de formulario
    document.getElementById('worker-form')?.addEventListener('submit', handleSave);
}

// --- FUNCIONES DE ACCIÓN ---

/**
 * Filtra las opciones de filial según el rol seleccionado
 */
function updateFilialOptions() {
    const rolSelect = document.getElementById('w-rol');
    const filialSelect = document.getElementById('w-id_filial');
    if (!rolSelect || !filialSelect) return;

    const selectedRol = rolSelect.value;
    const previousValue = filialSelect.dataset.pendingValue || filialSelect.value;

    filialSelect.innerHTML = '';

    if (selectedRol === 'administrador') {
        // Global: Solo Sede Central
        const option = document.createElement('option');
        option.value = "";
        option.textContent = "Sede Central";
        filialSelect.appendChild(option);
        filialSelect.value = "";
        filialSelect.disabled = true;
    } else {
        // Filial: Mostrar sedes disponibles (No mostrar Sede Central)
        filialSelect.disabled = false;
        const filiales = [
            { id: "1", nombre: "Filial Madrid" },
            { id: "2", nombre: "Filial Barcelona" },
            { id: "3", nombre: "Filial Sevilla" }
        ];

        filiales.forEach(f => {
            const option = document.createElement('option');
            option.value = f.id;
            option.textContent = f.nombre;
            filialSelect.appendChild(option);
        });

        if (previousValue && previousValue !== "") {
            filialSelect.value = previousValue;
        }
    }
    // Limpiamos el valor temporal
    delete filialSelect.dataset.pendingValue;
}

function openModal(id = null) {
    const modal = document.getElementById('worker-modal');
    const form = document.getElementById('worker-form');
    const title = document.getElementById('modal-title');
    const filialSelect = document.getElementById('w-id_filial');
    
    form.reset();
    document.getElementById('w-id').value = "";
    
    // Resetear estilos de error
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
            
            // Guardamos el ID de filial temporalmente para que updateFilialOptions lo use
            filialSelect.dataset.pendingValue = worker.id_filial || "";
            
            document.getElementById('w-password').placeholder = "Dejar en blanco para mantener actual";
        }
    } else {
        title.textContent = "Añadir Trabajador";
        document.getElementById('w-password').placeholder = "••••••••";
    }
    
    // Ejecutar lógica de filtrado de filiales al abrir
    updateFilialOptions();
    modal.classList.remove('hidden');
}

function closeModal() {
    document.getElementById('worker-modal').classList.add('hidden');
}

/**
 * Gestiona el guardado del trabajador
 */
async function handleSave(e) {
    e.preventDefault();
    const form = e.target;
    
    const dniInput = document.getElementById('w-dni');
    const emailInput = document.getElementById('w-email');
    
    const dniValue = dniInput.value.trim().toUpperCase();
    const emailValue = emailInput.value.trim().toLowerCase();
    
    // --- VALIDACIONES ---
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
        showStatusFeedback("Error al añadir trabajador, revise los campos", "error");
        return; 
    }

    // --- ENVÍO ---
    const formData = new FormData(form);
    // Si el select está disabled, FormData no lo pilla, lo forzamos si es necesario:
    if (document.getElementById('w-id_filial').disabled) {
        formData.set('id_filial', "");
    }

    const id = formData.get('id');
    const currentUser = JSON.parse(sessionStorage.getItem('user'));
    
    formData.append('rol_solicitante', currentUser.rol);
    formData.set('dni', dniValue);

    try {
        let result;
        if (id && id !== "") {
            result = await workerController.updateWorker(formData);
        } else {
            result = await workerController.addWorker(formData);
        }

        if (result.success) {
            showStatusFeedback("Cambios guardados correctamente", "success");
            closeModal();
            form.reset();
            await loadWorkers();
        } else {
            showStatusFeedback(result.message || "Error al añadir trabajador, revise los campos", "error");
        }
    } catch (error) {
        console.error("Error en handleSave:", error);
        showStatusFeedback("Error crítico de conexión", "error");
    }
}

/**
 * Notificaciones (Toasts)
 */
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

/**
 * Eliminación
 */
async function handleDelete(id, name) {
    if (confirm(`¿Estás seguro de que deseas eliminar a ${name}?`)) {
        try {
            const result = await workerController.deleteWorker(id);
            if (result.success) {
                showStatusFeedback("Trabajador eliminado", "success");
                await loadWorkers();
            } else {
                showStatusFeedback(result.message || "Error al eliminar", "error");
            }
        } catch (error) {
            showStatusFeedback("Error de conexión", "error");
        }
    }
}