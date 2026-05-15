/**
 * Ubicación: src/Infrastructure/UI/Admin/management_vehicles.js
 */

export async function initManagementVehicles() {
    // --- Elementos del DOM ---
    const grid = document.getElementById('vehicles-grid');
    const form = document.getElementById('vehicle-form');
    const modal = document.getElementById('vehicle-modal');
    const imgInput = document.getElementById('v-imagen');
    const preview = document.getElementById('v-preview');
    const placeholder = document.getElementById('v-placeholder');
    
    // Modal de Eliminación Estético
    const deleteModal = document.getElementById('delete-modal');
    const btnConfirmDelete = document.getElementById('btn-confirm-delete');
    const btnCancelDelete = document.getElementById('btn-cancel-delete');
    
    const btnOpen = document.getElementById('btn-open-vehicle-modal');
    const btnClose = document.getElementById('btn-close-v-modal');
    const btnCancel = document.getElementById('btn-cancel-v-modal');
    const filterFilial = document.getElementById('filter-filial');

    // Variable de estado para el borrado
    let vehicleIdToDelete = null;

    /**
     * 1. Carga inicial de datos
     */
    const loadData = async () => {
        try {
            const resFiliales = await fetch('../../api/routes/filiales/getFiliales.php');
            const data = await resFiliales.json();
            const listaFiliales = data.filiales || [];
            const citySelect = document.getElementById('v-ciudad');
            
            if (listaFiliales.length > 0) {
                const cityOptions = listaFiliales.map(f => `<option value="${f.Ciudad}">${f.Ciudad}</option>`).join('');
                citySelect.innerHTML = '<option value="">Seleccionar Ciudad</option>' + cityOptions;
                filterFilial.innerHTML = '<option value="all">Todas las sedes</option>' + cityOptions;
            }
            await loadVehicles();
        } catch (error) {
            console.error("Error inicializando datos:", error);
        }
    };

    const loadVehicles = async (ciudadFiltro = 'all') => {
        try {
            const res = await fetch('../../api/routes/vehiculos/getVehicle.php');
            const data = await res.json();
            if (data.success) {
                let flota = data.vehiculos;
                if (ciudadFiltro !== 'all') {
                    flota = flota.filter(v => v.Ciudad === ciudadFiltro);
                }
                renderVehicles(flota);
            }
        } catch (error) {
            console.error("Error cargando vehículos:", error);
        }
    };

    /**
     * 2. Renderizado de tarjetas
     */
    const renderVehicles = (vehiculos) => {
        if (!grid) return;
        if (vehiculos.length === 0) {
            grid.innerHTML = `<div class="col-span-full py-20 text-center"><p class="text-slate-400 font-bold">No hay vehículos registrados</p></div>`;
            return;
        }

        grid.innerHTML = vehiculos.map(v => `
            <div class="bg-white rounded-[2.5rem] overflow-hidden shadow-lg border border-slate-50 group animate-fade-in">
                <div class="relative h-52 overflow-hidden bg-slate-100">
                    <img src="${v.imagenRuta}" class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110">
                    <div class="absolute top-4 right-4 flex gap-2">
                        <button onclick="editVehicle(${v.ID})" class="w-10 h-10 bg-white/90 rounded-2xl flex items-center justify-center text-slate-700 hover:bg-indigo-600 hover:text-white transition-all shadow-sm">
                            <i class="ri-edit-2-line"></i>
                        </button>
                        <button onclick="deleteVehicle(${v.ID})" class="w-10 h-10 bg-white/90 rounded-2xl flex items-center justify-center text-red-500 hover:bg-red-500 hover:text-white transition-all shadow-sm">
                            <i class="ri-delete-bin-6-line"></i>
                        </button>
                    </div>
                </div>
                <div class="p-7">
                    <h4 class="text-xl font-black text-slate-800">${v.Marca} ${v.Modelo}</h4>
                    <div class="flex justify-between items-center mt-4">
                        <p class="text-indigo-600 font-black text-lg">${v.Precio}€/día</p>
                        <span class="text-[10px] bg-slate-50 px-2 py-1 rounded-lg font-bold text-slate-400 uppercase tracking-wider">${v.Ciudad}</span>
                    </div>
                </div>
            </div>
        `).join('');
        document.getElementById('vehicle-count').textContent = `${vehiculos.length} vehículos registrados`;
    };

    /**
     * 3. Lógica de Guardado (Añadir / Editar)
     */
    form.onsubmit = async (e) => {
        e.preventDefault();
        
        const rawFormData = new FormData(form);
        const processedData = new FormData();
        const id = document.getElementById('v-id').value;

        // Mapeo manual para asegurar que el PHP recibe los nombres con prefijo v-
        processedData.append('id', id);
        processedData.append('v-marca', rawFormData.get('marca'));
        processedData.append('v-modelo', rawFormData.get('modelo'));
        processedData.append('v-ano', rawFormData.get('ano'));
        processedData.append('v-kilometros', rawFormData.get('kilometros'));
        processedData.append('v-precio', rawFormData.get('precio'));
        processedData.append('v-ciudad', rawFormData.get('ciudad'));
        processedData.append('v-plazas', rawFormData.get('plazas'));
        processedData.append('v-transmision', rawFormData.get('transmision'));
        
        if (imgInput.files[0]) {
            processedData.append('v-imagen', imgInput.files[0]);
        }

        const url = (id && id.trim() !== "") 
            ? '../../api/routes/vehiculos/editVehicleWithImage.php' 
            : '../../api/routes/vehiculos/addVehicleWithImage.php';

        try {
            const res = await fetch(url, { method: 'POST', body: processedData });
            const result = await res.json();
            
            if (result.success) {
                modal.classList.add('hidden');
                form.reset();
                await loadVehicles();
            } else {
                alert("Error: " + result.message);
            }
        } catch (error) {
            console.error("Error al guardar:", error);
        }
    };

    /**
     * 4. Gestión de Modales de Formulario
     */
    btnOpen.onclick = () => {
        form.reset();
        document.getElementById('v-id').value = '';
        document.getElementById('v-modal-title').textContent = 'Registrar Vehículo';
        preview.classList.add('hidden');
        placeholder.classList.remove('hidden');
        modal.classList.remove('hidden');
    };

    [btnClose, btnCancel].forEach(btn => {
        if (btn) btn.onclick = () => modal.classList.add('hidden');
    });

    if (imgInput) {
        imgInput.onchange = (e) => {
            const [file] = e.target.files;
            if (file) {
                preview.src = URL.createObjectURL(file);
                preview.classList.remove('hidden');
                placeholder.classList.add('hidden');
            }
        };
    }

    /**
     * 5. Funciones Globales para tarjetas
     */
    window.editVehicle = async (id) => {
        document.getElementById('v-modal-title').textContent = 'Editar Vehículo';
        try {
            const res = await fetch(`../../api/routes/vehiculos/getVehicle.php`);
            const data = await res.json();
            const v = data.vehiculos.find(item => item.ID == id);

            if (v) {
                document.getElementById('v-id').value = v.ID;
                document.getElementsByName('marca')[0].value = v.Marca;
                document.getElementsByName('modelo')[0].value = v.Modelo;
                document.getElementsByName('ano')[0].value = v.Ano;
                document.getElementsByName('precio')[0].value = v.Precio;
                document.getElementsByName('ciudad')[0].value = v.Ciudad;
                document.getElementsByName('plazas')[0].value = v.Plazas;
                document.getElementsByName('transmision')[0].value = v.Transmision;
                document.getElementsByName('kilometros')[0].value = v.Kilometros;
                
                preview.src = v.imagenRuta;
                preview.classList.remove('hidden');
                placeholder.classList.add('hidden');
                modal.classList.remove('hidden');
            }
        } catch (error) { console.error(error); }
    };

    // --- LÓGICA DE ELIMINACIÓN CORREGIDA ---
    window.deleteVehicle = (id) => {
        vehicleIdToDelete = id;
        deleteModal.classList.remove('hidden');
    };

    btnCancelDelete.onclick = () => {
        deleteModal.classList.add('hidden');
        vehicleIdToDelete = null;
    };

    btnConfirmDelete.onclick = async () => {
        if (!vehicleIdToDelete) return;

        try {
            // Obtenemos los datos de sesión para cumplir con los requisitos del PHP
            const sessionData = sessionStorage.getItem('user'); 
            if (!sessionData) {
                alert("Sesión no encontrada. Por favor, inicia sesión de nuevo.");
                return;
            }

            const user = JSON.parse(sessionData);
            const fd = new FormData();
            
            fd.append('id', vehicleIdToDelete);
            fd.append('rol_solicitante', user.rol); // Requerido por deleteVehicle.php
            
            // Si el usuario tiene id_filial, lo enviamos (para administradores de filial)
            if (user.id_filial) {
                fd.append('id_filial_solicitante', user.id_filial);
            }

            const res = await fetch('../../api/routes/vehiculos/deleteVehicle.php', { 
                method: 'POST', 
                body: fd 
            });
            
            const result = await res.json();

            if (result.success) {
                deleteModal.classList.add('hidden');
                await loadVehicles();
            } else {
                alert("Error del servidor: " + result.message);
            }
        } catch (error) {
            console.error("Error al eliminar:", error);
        } finally {
            vehicleIdToDelete = null;
        }
    };

    // Filtro por filial
    if (filterFilial) {
        filterFilial.onchange = (e) => loadVehicles(e.target.value);
    }

    loadData();
}