/**
 * Ubicación: src/Infrastructure/UI/admin_filial/dashboard.js
 * Descripción: Enrutador SPA y gestor del perfil del Administrador de Filial.
 */
import { WorkerController } from '../../Controllers/WorkerController.js';
import { initManagementVehicles } from './management_vehicles.js';
import { initManagementReservas } from './management_reservas.js';

const workerController = new WorkerController();

document.addEventListener('DOMContentLoaded', async () => {
    // 1. Verificación e Inspección de Sesión
    const userData = JSON.parse(sessionStorage.getItem('user'));
    
    if (!userData || userData.rol !== 'administrador_filial') {
        sessionStorage.clear();
        window.location.href = '../login.html';
        return;
    }

    // 2. Elementos del cascarón
    const filialAdminName = document.getElementById('filial-admin-name');
    if (filialAdminName) filialAdminName.textContent = userData.nombre;

    // Rellenar campos del perfil de entrada
    fillFilialProfileFields(userData);

    // 3. Sistema de navegación SPA
    const navButtons = document.querySelectorAll('#filial-nav-menu .nav-link');
    const profileSection = document.getElementById('section-perfil');
    const dynamicArea = document.getElementById('dynamic-content-area');

    navButtons.forEach(btn => {
        btn.addEventListener('click', async () => {
            const target = btn.dataset.section;

            // UI: Alternar clase activa en menú superior
            navButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            // Resetear comportamientos del navegador
            document.body.classList.remove('modal-open');
            window.scrollTo(0, 0);

            // Ocultar todas las vistas base
            profileSection.classList.remove('active');
            dynamicArea.classList.remove('active');

            switch (target) {
                case 'perfil':
                    profileSection.classList.add('active');
                    break;
                
                case 'vehiculos':
                    dynamicArea.classList.add('active');
                    await loadFilialDynamicSection('management_vehicles.html', () => {
                        initManagementVehicles(); 
                    });
                    break;
  
                case 'reservas':
                    dynamicArea.classList.add('active');
                    await loadFilialDynamicSection('management_reservas.html', () => {
                        initManagementReservas(); 
                    });
                    break;

                default:
                    dynamicArea.classList.add('active');
                    dynamicArea.innerHTML = `
                        <div class="flex flex-col items-center justify-center h-64 text-slate-400">
                            <i class="ri-alert-line text-5xl mb-4"></i>
                            <p class="font-bold uppercase tracking-widest text-xs">Pestaña no encontrada</p>
                        </div>`;
                    break;
            }
        });
    });

    // 4. Configurar Lógica de Edición del Perfil
    setupFilialProfileEdition();

    // 5. Cierre de Sesión Seguro
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            sessionStorage.clear();
            window.location.href = '../login.html';
        });
    }
});

/**
 * Realiza la inyección asíncrona de los fragmentos HTML de la filial
 * Corregida: Ahora acepta un callback (callbackInit) y lo ejecuta tras montar el DOM
 */
async function loadFilialDynamicSection(htmlFileName, callbackInit = null) {
    const dynamicArea = document.getElementById('dynamic-content-area');
    if (!dynamicArea) return;

    dynamicArea.innerHTML = `
        <div class="flex flex-col items-center justify-center h-64 gap-4 animate-fade-in">
            <div class="w-12 h-12 border-4 border-slate-100 border-t-indigo-600 rounded-full animate-spin"></div>
            <p class="text-slate-400 font-bold text-xs uppercase tracking-widest">Sincronizando información de sede...</p>
        </div>`;

    try {
        const response = await fetch(`./${htmlFileName}`);
        if (!response.ok) throw new Error("Fallo al obtener la vista secundaria.");
        const html = await response.text();

        dynamicArea.innerHTML = html;

        // Inyección dinámica del CSS de la sección
        const sectionName = htmlFileName.split('.')[0];
        const cssId = `css-${sectionName}`;

        if (!document.getElementById(cssId)) {
            const link = document.createElement('link');
            link.id = cssId;
            link.rel = 'stylesheet';
            link.href = `../assets/css/${sectionName}.css`;
            document.head.appendChild(link);
        }

        // ¡CRUCIAL!: Si nos han pasado una función de inicialización, la despertamos aquí
        if (callbackInit && typeof callbackInit === 'function') {
            callbackInit();
        }

    } catch (error) {
        console.error("Error al inyectar sección dinámica:", error);
        dynamicArea.innerHTML = `
            <div class="p-10 text-center">
                <i class="ri-error-warning-line text-rose-500 text-5xl mb-4 inline-block"></i>
                <p class="text-rose-600 font-bold uppercase text-xs tracking-widest">Error al cargar el componente de sede</p>
            </div>`;
    }
}

function fillFilialProfileFields(user) {
    if (!user) return;
    
    const mapping = {
        'p-nombre': user.nombre,
        'p-apellidos': user.apellidos,
        'p-email': user.email,
        'p-dni': user.dni,
        'p-rol': 'Administrador de Filial'
    };

    for (const [id, val] of Object.entries(mapping)) {
        const input = document.getElementById(id);
        if (input) input.value = val || '';
    }

    const avatar = document.getElementById('p-avatar-initial');
    const nameBanner = document.getElementById('p-full-name');
    const emailBanner = document.getElementById('p-header-email');
    const filialBanner = document.getElementById('p-header-filial');

    if (avatar) avatar.textContent = user.nombre ? user.nombre.charAt(0).toUpperCase() : '?';
    if (nameBanner) nameBanner.textContent = `${user.nombre || ''} ${user.apellidos || ''}`;
    if (emailBanner) emailBanner.textContent = user.email || '';
    if (filialBanner) filialBanner.textContent = user.id_filial ? `Filial #${user.id_filial}` : 'No Definida';
}

function setupFilialProfileEdition() {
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
                if (input) {
                    input.removeAttribute('readonly');
                    input.classList.add('edit-mode');
                }
            });
            if (inputsToEdit[0]) inputsToEdit[0].focus();
        } else {
            const updatedData = {
                nombre: inputsToEdit[0].value.trim(),
                apellidos: inputsToEdit[1].value.trim(),
                password: inputsToEdit[2].value
            };

            if (!updatedData.nombre || !updatedData.apellidos) {
                showStatusMessage("El nombre y apellidos no pueden estar vacíos", "error");
                return;
            }

            try {
                const response = await workerController.updateWorkerProfile(updatedData);
                if (response.success) {
                    showStatusMessage("Perfil actualizado con éxito", "success");
                    
                    const user = JSON.parse(sessionStorage.getItem('user'));
                    const updatedUser = { ...user, ...updatedData };
                    delete updatedUser.password;

                    sessionStorage.setItem('user', JSON.stringify(updatedUser));
                    
                    const filialAdminName = document.getElementById('filial-admin-name');
                    if (filialAdminName) filialAdminName.textContent = updatedUser.nombre;
                    
                    fillFilialProfileFields(updatedUser);
                    inputsToEdit[2].value = "";

                    isEditing = false;
                    editBtn.innerHTML = '<i class="ri-edit-line mr-2"></i>Editar Perfil';
                    editBtn.classList.replace('bg-indigo-600', 'bg-lila-custom');
                    editBtn.classList.remove('text-white');

                    inputsToEdit.forEach(input => {
                        if (input) {
                            input.setAttribute('readonly', true);
                            input.classList.remove('edit-mode');
                        }
                    });
                } else {
                    showStatusMessage(response.message || "Error al actualizar", "error");
                }
            } catch (error) {
                showStatusMessage("Error de conexión con el servidor", "error");
            }
        }
    });
}

function showStatusMessage(text, type) {
    const msg = document.getElementById('profile-message');
    if (!msg) return;

    msg.textContent = text;
    const colors = type === 'success' ? 'bg-green-100 text-green-700 border-green-200' : 'bg-red-100 text-red-700 border-red-200';
    msg.className = `px-6 py-2 rounded-2xl text-sm font-bold shadow-sm border transition-all duration-300 ${colors}`;
    msg.classList.remove('hidden');

    setTimeout(() => msg.classList.add('hidden'), 4000);
}