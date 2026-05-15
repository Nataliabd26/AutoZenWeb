/**
 * Ubicación: src/Infrastructure/UI/Admin/admin_main.js
 */
import { WorkerController } from '../../Controllers/WorkerController.js';

// Instanciamos el controlador específico para trabajadores/administradores
const workerController = new WorkerController();

document.addEventListener('DOMContentLoaded', () => {
    // 1. Validar sesión y datos del usuario
    const userData = JSON.parse(sessionStorage.getItem('user'));
    
    if (!userData || (userData.rol !== 'administrador' && userData.rol !== 'administrador_filial')) {
        window.location.href = '../../public/login.html';
        return;
    }

    // Saludo en el header
    const adminNameDisplay = document.getElementById('admin-name-display');
    if (adminNameDisplay) {
        adminNameDisplay.textContent = userData.nombre;
    }
    
    // Rellenar campos iniciales (Formulario + Profile Card)
    fillProfileFields(userData);

    // 2. Navegación SPA (Tabs)
    const navButtons = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('.admin-section');

    navButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const target = btn.dataset.section;

            // Gestión de clases activas
            navButtons.forEach(b => b.classList.remove('bg-white/60', 'shadow-sm', 'text-indigo-600', 'active'));
            sections.forEach(s => s.classList.remove('active'));

            btn.classList.add('bg-white/60', 'shadow-sm', 'text-indigo-600', 'active');
            const targetSection = document.getElementById(`section-${target}`);
            if (targetSection) targetSection.classList.add('active');

            // Carga dinámica de datos según la sección
            if (target === 'trabajadores') loadWorkers();
        });
    });

    // 3. Funcionalidad de Edición de Perfil
    const editBtn = document.getElementById('edit-profile-btn');
    
    const inputsToEdit = [
        document.getElementById('p-nombre'),
        document.getElementById('p-apellidos'),
        document.getElementById('p-password')
    ];
    
    let isEditing = false;

    if (editBtn) {
        editBtn.addEventListener('click', async () => {
            if (!isEditing) {
                // MODO EDICIÓN: ACTIVAR
                isEditing = true;
                editBtn.innerHTML = '<i class="ri-save-line mr-2"></i>Guardar Cambios';
                editBtn.style.backgroundColor = '#dcdcf5';
                
                inputsToEdit.forEach(input => {
                    if(input) {
                        input.removeAttribute('readonly');
                        input.classList.add('edit-mode');
                    }
                });
                if(inputsToEdit[0]) inputsToEdit[0].focus();
            } else {
                // MODO EDICIÓN: GUARDAR
                const success = await saveProfileChanges(inputsToEdit);
                
                if (success) {
                    isEditing = false;
                    editBtn.innerHTML = '<i class="ri-edit-line mr-2"></i>Editar Perfil';
                    editBtn.style.backgroundColor = '#e6e6fa';
                    
                    inputsToEdit.forEach(input => {
                        if(input) {
                            input.setAttribute('readonly', true);
                            input.classList.remove('edit-mode');
                        }
                    });
                }
            }
        });
    }

    // 4. Cerrar sesión
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            sessionStorage.clear();
            window.location.href = '../../public/login.html';
        });
    }
});

/**
 * Rellena los inputs de la sección perfil y la Profile Card superior
 */
function fillProfileFields(user) {
    // A. Rellenar inputs del formulario
    const fields = {
        'p-nombre': user.nombre,
        'p-apellidos': user.apellidos,
        'p-email': user.email,
        'p-dni': user.dni
    };

    for (const [id, value] of Object.entries(fields)) {
        const el = document.getElementById(id);
        if (el) el.value = value || '';
    }
    
    const rolFormateado = user.rol ? user.rol.charAt(0).toUpperCase() + user.rol.slice(1).replace('_', ' ') : 'Usuario';
    const pRolInput = document.getElementById('p-rol');
    if (pRolInput) pRolInput.value = rolFormateado;

    // B. Rellenar la Profile Card (Tarjeta Visual)
    const avatarInitial = document.getElementById('p-avatar-initial');
    const fullName = document.getElementById('p-full-name');
    const headerEmail = document.getElementById('p-header-email');
    const headerRol = document.getElementById('p-header-rol');
    const headerFilial = document.getElementById('p-header-filial');

    if (avatarInitial) avatarInitial.textContent = user.nombre ? user.nombre.charAt(0).toUpperCase() : '?';
    if (fullName) fullName.textContent = `${user.nombre || ''} ${user.apellidos || ''}`;
    if (headerEmail) headerEmail.textContent = user.email || '';
    if (headerRol) headerRol.textContent = rolFormateado;
    if (headerFilial) headerFilial.textContent = user.filial_id ? `Filial ${user.filial_id}` : 'Sede Central';
}

/**
 * Procesa el guardado de cambios con mensajes personalizados
 */
async function saveProfileChanges(inputs) {
    const pPassword = document.getElementById('p-password');
    
    const updatedData = {
        nombre: inputs[0].value,
        apellidos: inputs[1].value,
        password: pPassword ? pPassword.value : "" 
    };

    try {
        const response = await workerController.updateWorkerProfile(updatedData);

        if (response.success) {
            showStatusMessage("Tu perfil se ha actualizado correctamente", "success");
            
            // Actualizar sesión
            const user = JSON.parse(sessionStorage.getItem('user'));
            const newUser = { ...user, ...updatedData };
            delete newUser.password; 
            sessionStorage.setItem('user', JSON.stringify(newUser));
            
            // Actualizar elementos visuales (Saludo, Formulario y Profile Card)
            const adminNameDisplay = document.getElementById('admin-name-display');
            if (adminNameDisplay) adminNameDisplay.textContent = updatedData.nombre;
            
            fillProfileFields(newUser); // Esto actualiza la tarjeta de arriba automáticamente
            
            if (pPassword) {
                pPassword.value = "";
                pPassword.placeholder = "••••••••";
            }
            
            return true;
        } else {
            showStatusMessage("No se ha podido actualizar tu perfil", "error");
            return false;
        }
    } catch (error) {
        console.error("Error al guardar cambios:", error);
        showStatusMessage("No se ha podido actualizar tu perfil", "error");
        return false;
    }
}

/**
 * Muestra mensajes de estado (Toast) en el contenedor profile-message
 */
function showStatusMessage(text, type) {
    const msgContainer = document.getElementById('profile-message');
    if (!msgContainer) return;

    msgContainer.textContent = text;
    msgContainer.classList.remove('hidden', 'bg-green-100', 'text-green-700', 'border-green-200', 'bg-red-100', 'text-red-700', 'border-red-200');
    msgContainer.classList.add('animate-fade-in');

    if (type === 'success') {
        msgContainer.classList.add('bg-green-100', 'text-green-700', 'border-green-200');
    } else {
        msgContainer.classList.add('bg-red-100', 'text-red-700', 'border-red-200');
    }

    msgContainer.classList.remove('hidden');

    setTimeout(() => {
        msgContainer.classList.add('hidden');
    }, 4000);
}

/**
 * Carga la tabla de trabajadores
 */
async function loadWorkers() {
    try {
        const response = await fetch('../../../api/routes/trabajadores/getWorkers.php');
        const workers = await response.json();
        
        const tbody = document.getElementById('workers-table-body');
        if (!tbody) return;

        tbody.innerHTML = workers.map(w => `
            <tr class="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                <td class="p-4 text-sm font-medium text-slate-700">${w.nombre} ${w.apellidos}</td>
                <td class="p-4 text-sm text-slate-500">${w.email}</td>
                <td class="p-4">
                    <span class="px-2 py-1 rounded-md text-[10px] font-bold uppercase ${w.rol === 'administrador' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}">
                        ${w.rol.replace('_', ' ')}
                    </span>
                </td>
                <td class="p-4 text-sm text-slate-500">${w.filial_nombre || 'Sede Central'}</td>
                <td class="p-4 flex gap-2">
                    <button class="p-2 hover:bg-indigo-50 rounded-lg text-slate-400 hover:text-indigo-600 transition-colors">
                        <i class="ri-edit-line"></i>
                    </button>
                    <button class="p-2 hover:bg-red-50 rounded-lg text-slate-400 hover:text-red-500 transition-colors">
                        <i class="ri-delete-bin-line"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error("Error cargando trabajadores:", error);
    }
}