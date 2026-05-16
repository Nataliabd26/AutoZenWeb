/**
 * Ubicación: src/Infrastructure/UI/Admin/admin_main.js
 * Descripción: Controlador principal del Panel de Administración (SPA)
 */
import { WorkerController } from '../../Controllers/WorkerController.js';
import { FilialController } from '../../Controllers/FilialController.js';
import { initWorkersManagement } from './management_workers.js';
import { initManagementVehicles } from './management_vehicles.js';
import { initManagementFiliales } from './management_filiales.js';
import { initManagementReservas } from './management_reservas.js';

const workerController = new WorkerController();
const filialController = new FilialController();

document.addEventListener('DOMContentLoaded', async () => {
    // 1. Validar sesión
    const userData = JSON.parse(sessionStorage.getItem('user'));
    
    if (!userData || (userData.rol !== 'administrador' && userData.rol !== 'administrador_filial')) {
        window.location.href = '../../public/login.html';
        return;
    }

    const adminNameDisplay = document.getElementById('admin-name-display');
    if (adminNameDisplay) adminNameDisplay.textContent = userData.nombre;
    
    fillProfileFields(userData);

    // 2. CARGA INICIAL DE FILIALES (Para el perfil o elementos persistentes)
    await loadGlobalFiliales();

    // 3. Navegación SPA
    const navButtons = document.querySelectorAll('.nav-link');
    const profileSection = document.getElementById('section-perfil');
    const dynamicArea = document.getElementById('dynamic-content-area');

    navButtons.forEach(btn => {
        btn.addEventListener('click', async () => {
            const target = btn.dataset.section;

            // UI: Activar botón
            navButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            // Reset de Scroll y Modales
            document.body.classList.remove('modal-open');
            window.scrollTo(0, 0);

            // Reset de visibilidad de secciones
            profileSection.classList.remove('active');
            dynamicArea.classList.remove('active');

            switch (target) {
                case 'perfil':
                    profileSection.classList.add('active');
                    break;
                
                case 'vehiculos':
                    dynamicArea.classList.add('active');
                    // Cargamos el HTML externo y ejecutamos su lógica
                    await loadDynamicSection('management_vehicles.html', initManagementVehicles);
                    break;

                case 'trabajadores':
                    dynamicArea.classList.add('active');
                    await loadDynamicSection('management_workers.html', initWorkersManagement);
                    break;
                
                case 'filiales':
                    dynamicArea.classList.add('active');
                    await loadDynamicSection('management_filiales.html', initManagementFiliales);
                    break;
                
                case 'reservas':
                    dynamicArea.classList.add('active');
                    await loadDynamicSection('management_reservas.html', initManagementReservas);
                    break;

                default:
                    dynamicArea.classList.add('active');
                    dynamicArea.innerHTML = `
                        <div class="flex flex-col items-center justify-center h-64 text-slate-400">
                            <i class="ri-tools-line text-5xl mb-4"></i>
                            <p class="font-bold uppercase tracking-widest text-xs">Sección "${target}" en desarrollo</p>
                        </div>`;
                    break;
            }
        });
    });

    // 4. Configurar Edición de Perfil y Validaciones del Formulario de Trabajadores
    setupProfileEdition();
    setupWorkerFormValidations();

    // 5. Logout
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            sessionStorage.clear();
            window.location.href = '../../public/login.html';
        });
    }
});

/**
 * Carga el HTML dinámico, inyecta su CSS independiente si existe, y ejecuta la inicialización.
 */
async function loadDynamicSection(htmlFileName, initFunction) {
    const dynamicArea = document.getElementById('dynamic-content-area');
    
    dynamicArea.innerHTML = `
        <div class="flex flex-col items-center justify-center h-64 gap-4 animate-fade-in">
            <div class="w-12 h-12 border-4 border-slate-100 border-t-indigo-600 rounded-full animate-spin"></div>
            <p class="text-slate-400 font-bold text-xs uppercase tracking-widest">Sincronizando...</p>
        </div>`;

    try {
        const response = await fetch(`./${htmlFileName}`);
        if (!response.ok) throw new Error("Error en la carga de la sección");
        const html = await response.text();
        
        dynamicArea.innerHTML = html;

        // --- INYECCIÓN AUTOMÁTICA DE CSS INDEPENDIENTE ---
        const sectionName = htmlFileName.split('.')[0]; // Ej: "management_filiales"
        const cssId = `css-${sectionName}`;
        
        if (!document.getElementById(cssId)) {
            const link = document.createElement('link');
            link.id = cssId;
            link.rel = 'stylesheet';
            link.href = `../assets/css/${sectionName}.css`;
            document.head.appendChild(link);
        }

        // Tras cargar el HTML, repoblamos los selectores de filiales del DOM actual
        await loadGlobalFiliales();

        if (initFunction) {
            await initFunction();
        }
    } catch (error) {
        console.error(error);
        dynamicArea.innerHTML = `
            <div class="p-10 text-center">
                <i class="ri-error-warning-line text-red-400 text-5xl mb-4"></i>
                <p class="text-red-500 font-bold uppercase text-xs tracking-widest">Error al cargar la sección</p>
            </div>`;
    }
}

/**
 * Rellena selectores de filiales buscando en todo el DOM actual
 */
async function loadGlobalFiliales() {
    try {
        const filiales = await filialController.getAllFiliales();
        if (!filiales || !Array.isArray(filiales)) return;

        const optionsHtml = filiales.map(f => 
            `<option value="${f.ID}">${f.Nombre}</option>`
        ).join('');

        // Buscamos los IDs en el DOM (pueden estar en el index o en el dynamicArea)
        const selectFiltro = document.getElementById('filter-filial');
        const selectModalWorker = document.getElementById('w-id_filial');
        const selectModalVehicle = document.getElementById('v-ciudad');

        if (selectFiltro) selectFiltro.innerHTML = '<option value="all">Todas las sedes</option>' + optionsHtml;
        if (selectModalWorker) selectModalWorker.innerHTML = optionsHtml;
        if (selectModalVehicle) selectModalVehicle.innerHTML = optionsHtml;
        
    } catch (error) {
        console.error("Error al poblar selectores de filiales:", error);
    }
}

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

function setupProfileEdition() {
    const editBtn = document.getElementById('edit-profile-btn');
    if (!editBtn) return;

    const inputsToEdit = [
        document.getElementById('p-nombre'),
        document.getElementById('p-apellidos'),
        document.getElementById('p-password')
    ];
    
    let isEditing = false;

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

async function saveProfileChanges(inputs) {
    const updatedData = {
        nombre: inputs[0].value,
        apellidos: inputs[1].value,
        password: inputs[2].value 
    };

    try {
        const response = await workerController.updateWorkerProfile(updatedData);

        if (response.success) {
            showStatusMessage("Perfil actualizado", "success");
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
            showStatusMessage(response.message, "error");
            return false;
        }
    } catch (error) {
        showStatusMessage("Error de conexión", "error");
        return false;
    }
}

function showStatusMessage(text, type) {
    const msgContainer = document.getElementById('profile-message');
    if (!msgContainer) return;

    msgContainer.textContent = text;
    const styleClass = type === 'success' ? 'bg-green-100 text-green-700 border-green-200' : 'bg-red-100 text-red-700 border-red-200';
    msgContainer.className = `px-6 py-2 rounded-2xl text-sm font-bold shadow-sm border transition-all duration-300 animate-fade-in ${styleClass}`;
    
    msgContainer.classList.remove('hidden');
    setTimeout(() => msgContainer.classList.add('hidden'), 4000);
}

/**
 * Valida en tiempo real los campos de creación/edición de trabajadores.
 * Restringe la entrada a solo letras en nombre/apellidos y un formato DNI estricto.
 */
function setupWorkerFormValidations() {
    const wNombre = document.getElementById('w-nombre');
    const wApellidos = document.getElementById('w-apellidos');
    const wDni = document.getElementById('w-dni');
    const wForm = document.getElementById('worker-form');

    if (wNombre) {
        wNombre.addEventListener('input', (e) => {
            // Elimina cualquier carácter que no sea una letra o un espacio
            e.target.value = e.target.value.replace(/[^A-Za-záéíóúÁÉÍÓÚñÑ\s]/g, '');
        });
    }

    if (wApellidos) {
        wApellidos.addEventListener('input', (e) => {
            // Elimina cualquier carácter que no sea una letra o un espacio
            e.target.value = e.target.value.replace(/[^A-Za-záéíóúÁÉÍÓÚñÑ\s]/g, '');
        });
    }

    if (wDni) {
        wDni.addEventListener('input', (e) => {
            let value = e.target.value.toUpperCase();
            
            // Los primeros 8 dígitos deben ser numéricos
            let parteNumerica = value.substring(0, 8).replace(/[^0-9]/g, '');
            
            // El noveno dígito debe ser una letra
            let parteLetra = value.substring(8, 9).replace(/[^A-Z]/g, '');
            
            e.target.value = parteNumerica + parteLetra;
        });
    }

    if (wForm) {
        wForm.addEventListener('submit', (e) => {
            if (wDni) {
                const dniRegex = /^[0-9]{8}[A-Z]$/;
                if (wDni.value.length > 0 && !dniRegex.test(wDni.value)) {
                    e.preventDefault();
                    alert("El DNI no cumple con el formato obligatorio: 8 números y 1 letra final.");
                }
            }
        });
    }
}