/**
 * Ubicación: src/Infrastructure/UI/Admin/management_vehicles.js
 * Lógica para la gestión de flota con buscador y filtros en tiempo real.
 */

export async function initManagementVehicles() {
    // --- Elementos del DOM ---
    const grid = document.getElementById('vehicles-grid');
    const form = document.getElementById('vehicle-form');
    const modal = document.getElementById('vehicle-modal');
    const deleteModal = document.getElementById('delete-modal');
    
    const imgInput = document.getElementById('v-imagen');
    const preview = document.getElementById('v-preview');
    const placeholder = document.getElementById('v-placeholder');
    
    const btnOpen = document.getElementById('btn-open-vehicle-modal');
    // IMPORTANTE: IDs sincronizados con index_admin.html
    const searchInput = document.getElementById('vehicle-search'); 
    const filterFilial = document.getElementById('filter-filial'); 

    // --- Estado de la aplicación ---
    let allVehicles = []; 
    let vehicleIdToDelete = null;

    /**
     * Gestión de Visibilidad de Modales
     */
    const openM = (targetModal) => {
        if (!targetModal) return;
        targetModal.classList.add('active'); 
        document.body.classList.add('modal-open');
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
            // Cargamos vehículos directamente
            await loadVehicles();
            
            // Los selectores de filiales ya se cargan en admin_main.js de forma global,
            // pero nos aseguramos de que el listener de filtrado esté activo.
        } catch (error) {
            console.error("Error en la carga inicial:", error);
        }
    };

    const loadVehicles = async () => {
    try {
        const res = await fetch('../../api/routes/vehiculos/getVehicle.php');
        const data = await res.json();
        if (data.success) {
            allVehicles = data.vehiculos; 
            // Forzamos el renderizado inicial
            renderVehicles(allVehicles); 
        }
    } catch (error) {
        console.error("Error al cargar vehículos:", error);
    }
    };

    /**
     * 2. Lógica de Filtrado Combinado (Buscador + Sede)
     */
    const applyFilters = () => {
    const searchTerm = searchInput ? searchInput.value.toLowerCase().trim() : '';
    const selectedFilialId = filterFilial ? filterFilial.value : 'all';

    // Mapeo manual para vincular IDs de tu SQL con las Ciudades de la tabla Vehiculos
    const idToCity = {
        "1": "Madrid",
        "2": "Barcelona",
        "3": "Sevilla"
    };

    const filtered = allVehicles.filter(v => {
        // 1. Filtro de búsqueda por texto
        const matchesSearch = 
            v.Marca.toLowerCase().includes(searchTerm) || 
            v.Modelo.toLowerCase().includes(searchTerm);

        // 2. Filtro por Sede (Traducción de ID a Ciudad)
        let matchesCity = true;
        if (selectedFilialId !== 'all') {
            const ciudadObjetivo = idToCity[selectedFilialId];
            matchesCity = (v.Ciudad === ciudadObjetivo);
        }

        return matchesSearch && matchesCity;
    });

    renderVehicles(filtered);
    };

    /**
     * 3. Renderizado de Tarjetas
     */
    const renderVehicles = (vehiculos) => {
        if (!grid) return;
        
        if (vehiculos.length === 0) {
            grid.innerHTML = `
                <div class="col-span-full py-20 text-center animate-fade-in">
                    <i class="ri-search-2-line text-6xl text-slate-200"></i>
                    <p class="text-slate-400 font-bold mt-4 uppercase tracking-widest">No se encontraron vehículos</p>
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
                        <p class="text-slate-400 text-xs font-bold mt-1 uppercase tracking-wide"><i class="ri-map-pin-2-line"></i> ${v.Ciudad || 'Sede Central'}</p>
                    </div>
                    <div class="mt-auto pt-5 border-t border-slate-50 flex justify-between items-center">
                        <div class="flex flex-col">
                            <span class="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">Precio por día</span>
                            <p class="text-2xl font-black text-slate-800">${v.Precio}€</p>
                        </div>
                        <div class="w-10 h-10 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400">
                            <i class="ri-car-line"></i>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');
        
        const countLabel = document.getElementById('vehicle-count');
        if (countLabel) countLabel.textContent = `${vehiculos.length} vehículos mostrados`;
    };

    /**
     * 4. Listeners de Eventos
     */
    searchInput?.addEventListener('input', applyFilters);
    filterFilial?.addEventListener('change', applyFilters);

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

    // Botones de cierre
    document.getElementById('btn-close-v-modal')?.addEventListener('click', closeM);
    document.getElementById('btn-cancel-v-modal')?.addEventListener('click', closeM);
    document.getElementById('btn-cancel-v-delete')?.addEventListener('click', closeM);

    // Preview de imagen
    imgInput?.addEventListener('change', (e) => {
        const [file] = e.target.files;
        if (file) {
            if (preview) {
                preview.src = URL.createObjectURL(file);
                preview.classList.remove('hidden');
            }
            placeholder?.classList.add('hidden');
        }
    });

    /**
     * 5. Lógica de Envío (Añadir / Editar)
     */
    if (form) {
        form.onsubmit = async (e) => {
            e.preventDefault();
            const formData = new FormData(form);
            const id = document.getElementById('v-id').value;

            const url = (id && id.trim() !== "") 
                ? '../../api/routes/vehiculos/editVehicleWithImage.php' 
                : '../../api/routes/vehiculos/addVehicleWithImage.php';

            try {
                const res = await fetch(url, { method: 'POST', body: formData });
                const result = await res.json();
                if (result.success) {
                    closeM();
                    await loadVehicles();
                } else {
                    alert("Error: " + result.message);
                }
            } catch (error) { console.error("Error al guardar:", error); }
        };
    }

    /**
     * 6. Funciones Globales
     */
    window.editVehicle = async (id) => {
    const v = allVehicles.find(item => item.ID == id);
    if (v && form) {
        document.getElementById('v-modal-title').textContent = 'Editar Vehículo';
        document.getElementById('v-id').value = v.ID;
        
        form.querySelector('[name="marca"]').value = v.Marca;
        form.querySelector('[name="modelo"]').value = v.Modelo;
        form.querySelector('[name="ano"]').value = v.Ano;
        form.querySelector('[name="precio"]').value = v.Precio;
        form.querySelector('[name="id_filial"]').value = v.id_filial || v.ID_Filial; // Sincronizado con el select v-ciudad
        form.querySelector('[name="plazas"]').value = v.Plazas;
        form.querySelector('[name="transmision"]').value = v.Transmision;
        form.querySelector('[name="kilometros"]').value = v.Kilometros;
        form.querySelector('[name="matricula"]').value = v.Matricula || '';
            
            if (preview) {
                preview.src = v.imagenRuta;
                preview.classList.remove('hidden');
            }
            placeholder?.classList.add('hidden');
            openM(modal);
        }
    };

    window.deleteVehicle = (id) => {
        vehicleIdToDelete = id;
        openM(deleteModal);
    };

    document.getElementById('btn-confirm-v-delete')?.addEventListener('click', async () => {
        if (!vehicleIdToDelete) return;
        try {
            const user = JSON.parse(sessionStorage.getItem('user') || '{}');
            const fd = new FormData();
            fd.append('id', vehicleIdToDelete);
            fd.append('rol_solicitante', user.rol || 'admin');

            const res = await fetch('../../api/routes/vehiculos/deleteVehicle.php', { method: 'POST', body: fd });
            const result = await res.json();

            if (result.success) {
                closeM();
                await loadVehicles();
            } else {
                alert("Error: " + result.message);
            }
        } catch (error) { console.error("Error al borrar:", error); }
    });

    loadData();
}