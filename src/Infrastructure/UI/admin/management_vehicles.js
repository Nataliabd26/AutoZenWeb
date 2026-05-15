/**
 * Ubicación: src/Infrastructure/UI/Admin/management_vehicles.js
 * Lógica para la gestión de flota con modales globales.
 */

export async function initManagementVehicles() {
    // --- Elementos del DOM ---
    // Nota: Estos ahora se encuentran en index_admin.html, por lo que siempre deberían existir.
    const grid = document.getElementById('vehicles-grid');
    const form = document.getElementById('vehicle-form');
    const modal = document.getElementById('vehicle-modal');
    const deleteModal = document.getElementById('delete-modal');
    
    const imgInput = document.getElementById('v-imagen');
    const preview = document.getElementById('v-preview');
    const placeholder = document.getElementById('v-placeholder');
    
    const btnOpen = document.getElementById('btn-open-vehicle-modal');
    const filterFilial = document.getElementById('filter-filial');

    // Variable de estado para el borrado
    let vehicleIdToDelete = null;

    /**
     * Gestión de Visibilidad de Modales
     */
    const openM = (targetModal) => {
        if (!targetModal) return;
        targetModal.classList.add('active');
        document.body.classList.add('modal-open');
        
        // Reset de scroll interno
        const content = targetModal.querySelector('.modal-content');
        if (content) content.scrollTop = 0;
    };

    const closeM = () => {
        if (modal) modal.classList.remove('active');
        if (deleteModal) deleteModal.classList.remove('active');
        document.body.classList.remove('modal-open');
    };

    /**
     * 1. Carga de Datos Iniciales
     */
    const loadData = async () => {
        try {
            const resFiliales = await fetch('../../api/routes/filiales/getFiliales.php');
            const data = await resFiliales.json();
            const listaFiliales = data.filiales || [];
            
            const citySelect = document.getElementById('v-ciudad');
            
            if (listaFiliales.length > 0) {
                const cityOptions = listaFiliales.map(f => `<option value="${f.Ciudad}">${f.Ciudad}</option>`).join('');
                
                // Rellenamos el select del modal
                if (citySelect) {
                    citySelect.innerHTML = '<option value="">Seleccionar Sede/Ciudad</option>' + cityOptions;
                }
                // Rellenamos el filtro de la vista
                if (filterFilial) {
                    filterFilial.innerHTML = '<option value="all">Todas las sedes</option>' + cityOptions;
                }
            }
            await loadVehicles();
        } catch (error) {
            console.error("Error al cargar sedes:", error);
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
            console.error("Error al cargar vehículos:", error);
        }
    };

    /**
     * 2. Renderizado de Tarjetas
     */
    const renderVehicles = (vehiculos) => {
        if (!grid) return;
        
        if (vehiculos.length === 0) {
            grid.innerHTML = `
                <div class="col-span-full py-20 text-center animate-fade-in">
                    <i class="ri-car-washing-line text-6xl text-slate-200"></i>
                    <p class="text-slate-400 font-bold mt-4 uppercase tracking-widest">No hay vehículos en esta sede</p>
                </div>`;
            return;
        }

        grid.innerHTML = vehiculos.map(v => `
            <div class="bg-white rounded-[2.5rem] overflow-hidden shadow-lg border border-slate-50 group flex flex-col h-full animate-fade-in">
                <div class="relative h-56 overflow-hidden bg-slate-100">
                    <img src="${v.imagenRuta}" alt="${v.Marca}" class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110">
                    
                    <div class="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <button onclick="editVehicle(${v.ID})" class="w-10 h-10 bg-white/90 backdrop-blur-md rounded-2xl flex items-center justify-center text-slate-700 hover:bg-indigo-600 hover:text-white transition-all shadow-lg">
                            <i class="ri-edit-2-line"></i>
                        </button>
                        <button onclick="deleteVehicle(${v.ID})" class="w-10 h-10 bg-white/90 backdrop-blur-md rounded-2xl flex items-center justify-center text-red-500 hover:bg-red-500 hover:text-white transition-all shadow-lg">
                            <i class="ri-delete-bin-6-line"></i>
                        </button>
                    </div>

                    <div class="absolute bottom-4 left-4">
                        <span class="px-3 py-1 bg-white/90 backdrop-blur-md rounded-full text-[10px] font-black text-slate-800 uppercase tracking-tighter shadow-sm">
                            ${v.Ano}
                        </span>
                    </div>
                </div>
                <div class="p-7 flex flex-col flex-grow">
                    <div class="mb-4">
                        <span class="text-[10px] font-black text-indigo-500 uppercase tracking-widest bg-indigo-50 px-3 py-1 rounded-full">${v.Transmision}</span>
                        <h4 class="text-xl font-black text-slate-800 mt-2">${v.Marca} ${v.Modelo}</h4>
                        <p class="text-slate-400 text-xs font-bold mt-1 uppercase tracking-wide"><i class="ri-map-pin-2-line"></i> ${v.Ciudad}</p>
                    </div>
                    <div class="mt-auto pt-5 border-t border-slate-50 flex justify-between items-center">
                        <div class="flex flex-col">
                            <span class="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">Precio por día</span>
                            <p class="text-2xl font-black text-slate-800">${v.Precio}€</p>
                        </div>
                        <div class="w-10 h-10 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400">
                            <i class="ri-arrow-right-up-line"></i>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');
        
        const countLabel = document.getElementById('vehicle-count');
        if (countLabel) countLabel.textContent = `${vehiculos.length} vehículos disponibles`;
    };

    /**
     * 3. Lógica de Envío del Formulario
     */
    if (form) {
        form.onsubmit = async (e) => {
            e.preventDefault();
            const rawFormData = new FormData(form);
            const processedData = new FormData();
            const id = document.getElementById('v-id').value;

            // Mapeo manual para asegurar compatibilidad con el backend
            processedData.append('id', id);
            processedData.append('v-marca', rawFormData.get('marca'));
            processedData.append('v-modelo', rawFormData.get('modelo'));
            processedData.append('v-ano', rawFormData.get('ano'));
            processedData.append('v-kilometros', rawFormData.get('kilometros'));
            processedData.append('v-precio', rawFormData.get('precio'));
            processedData.append('v-ciudad', rawFormData.get('ciudad'));
            processedData.append('v-plazas', rawFormData.get('plazas'));
            processedData.append('v-transmision', rawFormData.get('transmision'));
            
            if (imgInput && imgInput.files[0]) {
                processedData.append('v-imagen', imgInput.files[0]);
            }

            const url = (id && id.trim() !== "") 
                ? '../../api/routes/vehiculos/editVehicleWithImage.php' 
                : '../../api/routes/vehiculos/addVehicleWithImage.php';

            try {
                const res = await fetch(url, { method: 'POST', body: processedData });
                const result = await res.json();
                
                if (result.success) {
                    closeM();
                    form.reset();
                    await loadVehicles();
                } else {
                    alert("Error: " + result.message);
                }
            } catch (error) {
                console.error("Error al guardar:", error);
            }
        };
    }

    /**
     * 4. Listeners y Eventos
     */
    if (btnOpen) {
        btnOpen.onclick = () => {
            if (form) form.reset();
            document.getElementById('v-id').value = '';
            document.getElementById('v-modal-title').textContent = 'Registrar Vehículo';
            if (preview) preview.classList.add('hidden');
            if (placeholder) placeholder.classList.remove('hidden');
            openM(modal);
        };
    }

    // Botones de cierre masivo
    ['btn-close-v-modal', 'btn-cancel-v-modal', 'btn-cancel-delete'].forEach(id => {
        const btn = document.getElementById(id);
        if (btn) btn.onclick = closeM;
    });

    // Preview de imagen en tiempo real
    if (imgInput) {
        imgInput.onchange = (e) => {
            const [file] = e.target.files;
            if (file) {
                if (preview) {
                    preview.src = URL.createObjectURL(file);
                    preview.classList.remove('hidden');
                }
                if (placeholder) placeholder.classList.add('hidden');
            }
        };
    }

    /**
     * 5. Funciones Globales de Ventana (Edit / Delete)
     */
    window.editVehicle = async (id) => {
        const title = document.getElementById('v-modal-title');
        if (title) title.textContent = 'Editar Vehículo';
        
        try {
            const res = await fetch(`../../api/routes/vehiculos/getVehicle.php`);
            const data = await res.json();
            const v = data.vehiculos.find(item => item.ID == id);

            if (v && form) {
                document.getElementById('v-id').value = v.ID;
                form.querySelector('[name="marca"]').value = v.Marca;
                form.querySelector('[name="modelo"]').value = v.Modelo;
                form.querySelector('[name="ano"]').value = v.Ano;
                form.querySelector('[name="precio"]').value = v.Precio;
                form.querySelector('[name="ciudad"]').value = v.Ciudad;
                form.querySelector('[name="plazas"]').value = v.Plazas;
                form.querySelector('[name="transmision"]').value = v.Transmision;
                form.querySelector('[name="kilometros"]').value = v.Kilometros;
                
                if (preview) {
                    preview.src = v.imagenRuta;
                    preview.classList.remove('hidden');
                }
                if (placeholder) placeholder.classList.add('hidden');
                openM(modal);
            }
        } catch (error) { console.error("Error al editar:", error); }
    };

    window.deleteVehicle = (id) => {
        vehicleIdToDelete = id;
        openM(deleteModal);
    };

    const confirmBtn = document.getElementById('btn-confirm-delete');
    if (confirmBtn) {
        confirmBtn.onclick = async () => {
            if (!vehicleIdToDelete) return;

            try {
                const sessionData = sessionStorage.getItem('user'); 
                const user = sessionData ? JSON.parse(sessionData) : {};

                const fd = new FormData();
                fd.append('id', vehicleIdToDelete);
                fd.append('rol_solicitante', user.rol || 'admin'); 
                if (user.id_filial) fd.append('id_filial_solicitante', user.id_filial);

                const res = await fetch('../../api/routes/vehiculos/deleteVehicle.php', { 
                    method: 'POST', 
                    body: fd 
                });
                const result = await res.json();

                if (result.success) {
                    closeM();
                    await loadVehicles();
                } else {
                    alert("No se pudo eliminar: " + result.message);
                }
            } catch (error) {
                console.error("Error al borrar:", error);
            } finally {
                vehicleIdToDelete = null;
            }
        };
    }

    if (filterFilial) {
        filterFilial.onchange = (e) => loadVehicles(e.target.value);
    }

    // Inicialización
    loadData();
}