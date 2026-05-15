/**
 * Ubicación: src/Infrastructure/UI/Admin/admin_main.js
 */
import { WorkerController } from '../../Controllers/WorkerController.js';
import { initWorkersManagement } from './management_workers.js';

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

    // 2. Navegación SPA (Carga Dinámica)
    const navButtons = document.querySelectorAll('.nav-link');
    const profileSection = document.getElementById('section-perfil');
    const dynamicArea = document.getElementById('dynamic-content-area');

    navButtons.forEach(btn => {
        btn.addEventListener('click', async () => {
            const target = btn.dataset.section;

            // Gestión de clases activas en botones
            navButtons.forEach(b => b.classList.remove('bg-white/60', 'shadow-sm', 'text-indigo-600', 'active'));
            btn.classList.add('bg-white/60', 'shadow-sm', 'text-indigo-600', 'active');

            // Lógica de visualización
            if (target === 'perfil') {
                dynamicArea.classList.remove('active');
                profileSection.classList.add('active');
            } else {
                profileSection.classList.remove('active');
                dynamicArea.classList.add('active');

                // Carga de módulos según el target
                if (target === 'trabajadores') {
                    await loadDynamicSection('management_workers.html', initWorkersManagement);
                } else {
                    dynamicArea.innerHTML = `
                        <div class="flex flex-col items-center justify-center h-64 text-slate-400">
                            <i class="ri-tools-line text-5xl mb-4"></i>
                            <p class="font-bold">Sección "${target}" en desarrollo</p>
                        </div>`;
                }
            }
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
                isEditing = true;
                editBtn.innerHTML = '<i class="ri-save-line mr-2"></i>Guardar Cambios';
                editBtn.classList.replace('bg-lila-custom', 'bg-indigo-600');
                editBtn.classList.add('text-white');
                
                inputsToEdit.forEach(input => {
                    if(input) {
                        input.removeAttribute('readonly');
                        input.classList.add('edit-mode');
                    }
                });
                if(inputsToEdit[0]) inputsToEdit[0].focus();
            } else {
                const success = await saveProfileChanges(inputsToEdit);
                if (success) {
                    isEditing = false;
                    editBtn.innerHTML = '<i class="ri-edit-line mr-2"></i>Editar Perfil';
                    editBtn.classList.replace('bg-indigo-600', 'bg-lila-custom');
                    editBtn.classList.remove('text-white');
                    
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
 * Función genérica para cargar HTML externo e inicializar su JS
 */
async function loadDynamicSection(htmlFileName, initFunction) {
    const dynamicArea = document.getElementById('dynamic-content-area');
    try {
        const response = await fetch(`./${htmlFileName}`);
        if (!response.ok) throw new Error("Error al cargar la plantilla");
        const html = await response.text();
        dynamicArea.innerHTML = html;

        if (initFunction) await initFunction();
    } catch (error) {
        dynamicArea.innerHTML = `<p class="p-10 text-red-500">Error: ${error.message}</p>`;
    }
}

/**
 * Rellena los inputs de la sección perfil y la Profile Card superior
 */
function fillProfileFields(user) {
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

    // Rellenar la Profile Card (Tarjeta Visual)
    const avatarInitial = document.getElementById('p-avatar-initial');
    const fullName = document.getElementById('p-full-name');
    const headerEmail = document.getElementById('p-header-email');
    const headerRol = document.getElementById('p-header-rol');
    const headerFilial = document.getElementById('p-header-filial');

    if (avatarInitial) avatarInitial.textContent = user.nombre ? user.nombre.charAt(0).toUpperCase() : '?';
    if (fullName) fullName.textContent = `${user.nombre || ''} ${user.apellidos || ''}`;
    if (headerEmail) headerEmail.textContent = user.email || '';
    if (headerRol) headerRol.textContent = rolFormateado;
    if (headerFilial) headerFilial.textContent = user.id_filial ? `Filial ${user.id_filial}` : 'Sede Central';
}

/**
 * Procesa el guardado de cambios del perfil
 */
async function saveProfileChanges(inputs) {
    const updatedData = {
        nombre: inputs[0].value,
        apellidos: inputs[1].value,
        password: inputs[2].value 
    };

    try {
        const response = await workerController.updateWorkerProfile(updatedData);

        if (response.success) {
            showStatusMessage("Tu perfil se ha actualizado correctamente", "success");
            const user = JSON.parse(sessionStorage.getItem('user'));
            const newUser = { ...user, ...updatedData };
            delete newUser.password; 
            sessionStorage.setItem('user', JSON.stringify(newUser));
            
            const adminNameDisplay = document.getElementById('admin-name-display');
            if (adminNameDisplay) adminNameDisplay.textContent = updatedData.nombre;
            
            fillProfileFields(newUser);
            inputs[2].value = "";
            return true;
        } else {
            showStatusMessage("Error: " + response.message, "error");
            return false;
        }
    } catch (error) {
        showStatusMessage("No se ha podido actualizar tu perfil", "error");
        return false;
    }
}

/**
 * Mensajes de estado (Toast)
 */
function showStatusMessage(text, type) {
    const msgContainer = document.getElementById('profile-message');
    if (!msgContainer) return;

    msgContainer.textContent = text;
    msgContainer.classList.remove('hidden', 'bg-green-100', 'text-green-700', 'border-green-200', 'bg-red-100', 'text-red-700', 'border-red-200');
    
    const styleClass = type === 'success' ? 'bg-green-100 text-green-700 border-green-200' : 'bg-red-100 text-red-700 border-red-200';
    msgContainer.className = `px-6 py-2 rounded-2xl text-sm font-bold shadow-sm border transition-all duration-300 ${styleClass}`;
    
    msgContainer.classList.remove('hidden');
    setTimeout(() => msgContainer.classList.add('hidden'), 4000);
}