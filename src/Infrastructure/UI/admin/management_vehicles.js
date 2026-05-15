/**
 * Ubicación: src/Infrastructure/UI/Admin/management_vehicles.js
 * Lógica para la gestión de flota con buscador y filtros en tiempo real.
 * ACTUALIZADO: Rutas dinámicas, corrección de borrado y consistencia de nombres de filiales.
 */

// URL base absoluta para evitar fallos de rutas relativas en la SPA
const BASE_IMG_URL = window.location.origin + "/AutoZenWeb/AutoZenWeb/public/vehicles_images/";

export async function initManagementVehicles() {
    console.log("Iniciando gestión de vehículos...");

    // --- Elementos del DOM ---
    const grid = document.getElementById('vehicles-grid');
    const form = document.getElementById('vehicle-form');
    const modal = document.getElementById('vehicle-modal');
    const deleteModal = document.getElementById('delete-modal');
    
    const imgInput = document.getElementById('v-imagen');
    const preview = document.getElementById('v-preview');
    const placeholder = document.getElementById('v-placeholder');
    
    const btnOpen = document.getElementById('btn-open-vehicle-modal');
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
     * 1. Carga de Vehículos desde la API
     */
    const loadVehicles = async () => {
        try {
            const res = await fetch('../../api/routes/vehiculos/getVehicle.php');
            const data = await res.json();
            if (data.success) {
                allVehicles = data.vehiculos; 
                renderVehicles(allVehicles); 
            }
        } catch (error) {
            console.error("Error al cargar vehículos:", error);
        }
    };

    /**
     * 2. Lógica de Filtrado Combinado (CORREGIDO PARA FILIALES)
     */
    const applyFilters = () => {
        const searchTerm = searchInput ? searchInput.value.toLowerCase().trim() : '';
        const selectedFilialSelect = filterFilial;
        
        let ciudadSeleccionada = "";
        if (selectedFilialSelect && selectedFilialSelect.value !== 'all' && selectedFilialSelect.selectedIndex !== -1) {
            // Limpiamos "Filial " para buscar solo por "Barcelona", "Madrid", etc.
            ciudadSeleccionada = selectedFilialSelect.options[selectedFilialSelect.selectedIndex].text
                .replace(/Filial\s+/i, '')
                .toLowerCase()
                .trim();
        }

        const filtered = allVehicles.filter(v => {
            const matchesSearch = 
                v.Marca.toLowerCase().includes(searchTerm) || 
                v.Modelo.toLowerCase().includes(searchTerm);

            let matchesCity = true;
            if (ciudadSeleccionada !== "") {
                matchesCity = v.Ciudad.toLowerCase().includes(ciudadSeleccionada);
            }

            return matchesSearch && matchesCity;
        });

        renderVehicles(filtered);
    };

    /**
     * 3. Renderizado de Tarjetas (CON URL ABSOLUTA)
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

        grid.innerHTML = vehiculos.map(v => {
            // Extraer solo el nombre del archivo para evitar rutas duplicadas
            const fileName = v.imagenRuta ? v.imagenRuta.split(/[\\/]/).pop() : 'car.png';
            const rutaImagenFull = BASE_IMG_URL + fileName;

            return `
            <div class="bg-white rounded-[2.5rem] overflow-hidden shadow-lg border border-slate-50 group flex flex-col h-full animate-fade-in">
                <div class="relative h-56 overflow-hidden bg-slate-100">
                    <img src="${rutaImagenFull}" 
                         alt="${v.Marca}" 
                         onerror="this.src='${BASE_IMG_URL}car.png'"
                         class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110">
                    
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
                            <i class="ri-car-line"></i>
                        </div>
                    </div>
                </div>
            </div>`;
        }).join('');
        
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
            const idField = document.getElementById('v-id');
            if (idField) idField.value = '';
            document.getElementById('v-modal-title').textContent = 'Registrar Vehículo';
            if (preview) {
                preview.src = '';
                preview.classList.add('hidden');
            }
            if (placeholder) placeholder.classList.remove('hidden');
            openM(modal);
        };
    }

    document.getElementById('btn-close-v-modal')?.addEventListener('click', closeM);
    document.getElementById('btn-cancel-v-modal')?.addEventListener('click', closeM);
    document.getElementById('btn-cancel-v-delete')?.addEventListener('click', closeM);

    imgInput?.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            if (preview) {
                preview.src = URL.createObjectURL(file);
                preview.classList.remove('hidden');
            }
            placeholder?.classList.add('hidden');
        }
    });

    /**
     * 5. Lógica de Envío (Guardar / Actualizar)
     */
    if (form) {
        form.onsubmit = async (e) => {
            e.preventDefault();
            const formData = new FormData(form);
    
            const ciudadSelect = document.getElementById('v-ciudad');
            // VALIDACIÓN MEJORADA: Comprobar que realmente haya una opción seleccionada
            if (ciudadSelect && ciudadSelect.selectedIndex !== -1 && ciudadSelect.value !== '') {
                // Limpiamos el texto para guardar "Barcelona" en lugar de "Filial Barcelona"
                const ciudadTexto = ciudadSelect.options[ciudadSelect.selectedIndex].text
                    .replace(/Filial\s+/i, '')
                    .trim();
                formData.set('ciudad', ciudadTexto); 
            } else {
                alert("Por favor, selecciona una Sede / Ciudad válida.");
                return;
            }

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
                    alert("¡Vehículo guardado correctamente!");
                } else {
                    alert("Error del servidor: " + result.message);
                }
            } catch (error) { 
                console.error("Error al guardar:", error); 
                alert("Error de conexión con el servidor");
            }
        };
    }

    /**
     * 6. Funciones Globales
     */
    window.editVehicle = (id) => {
        const v = allVehicles.find(item => item.ID == id);
        if (v && form) {
            document.getElementById('v-id').value = v.ID;
            document.getElementById('v-modal-title').textContent = 'Editar Vehículo';
            
            form.querySelector('[name="marca"]').value = v.Marca;
            form.querySelector('[name="modelo"]').value = v.Modelo;
            form.querySelector('[name="ano"]').value = v.Ano;
            form.querySelector('[name="precio"]').value = v.Precio;
            form.querySelector('[name="plazas"]').value = v.Plazas;
            form.querySelector('[name="transmision"]').value = v.Transmision;
            form.querySelector('[name="kilometros"]').value = v.Kilometros;
            
            const ciudadSelect = document.getElementById('v-ciudad');
            if (ciudadSelect) {
                Array.from(ciudadSelect.options).forEach(opt => {
                    // Normalizamos el texto de la opción para comparar con la base de datos
                    const optTextoLimpio = opt.text.replace(/Filial\s+/i, '').trim();
                    if (optTextoLimpio === v.Ciudad) opt.selected = true;
                });
            }
            
            if (preview) {
                const fileName = v.imagenRuta ? v.imagenRuta.split(/[\\/]/).pop() : 'car.png';
                preview.src = BASE_IMG_URL + fileName;
                preview.classList.remove('hidden');
                placeholder?.classList.add('hidden');
            }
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
            const fd = new FormData();
            fd.append('id', vehicleIdToDelete);
            // IMPORTANTE: Enviamos el rol para validar permisos en deleteVehicle.php
            fd.append('rol_solicitante', 'administrador');

            const res = await fetch('../../api/routes/vehiculos/deleteVehicle.php', { method: 'POST', body: fd });
            const result = await res.json();

            if (result.success) {
                closeM();
                await loadVehicles();
            } else {
                alert("Error: " + result.message);
            }
        } catch (error) { 
            console.error("Error al borrar:", error);
            alert("Error de red al intentar eliminar");
        }
    });

    await loadVehicles();
}