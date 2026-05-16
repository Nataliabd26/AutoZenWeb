/**
 * Ubicación: src/Infrastructure/UI/admin_filial/management_vehicles.js
 * Lógica de gestión de vehículos adaptada de forma nativa para el Administrador de Filial.
 * Conectado correctamente con VehiclesController respetando la arquitectura limpia del proyecto.
 */

export async function initManagementVehicles() {
    console.log("Iniciando gestión de vehículos de Filial...");

    // 1. Obtener la filial del trabajador desde la sesión activa
    const userSession = JSON.parse(sessionStorage.getItem('user'));
    if (!userSession || !userSession.id_filial) {
        console.error("Error: No se encontró id_filial en la sesión.");
        alert("Sesión inválida o sin privilegios de filial.");
        return;
    }
    
    const myFilialId = userSession.id_filial;
    let myFilialCity = ""; // Se rellenará dinámicamente desde la base de datos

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
    const titleBadge = document.getElementById('filial-title-badge');

    // --- Estado de la aplicación ---
    let filialVehicles = []; 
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
     * 1. Inicializar Datos de la Filial y Pintar la Interfaz (Círculo Morado)
     */
    const initFilialContext = async () => {
        try {
            // Consultamos a tu endpoint el nombre real de nuestra filial
            const res = await fetch(`../../api/routes/filiales/getFilial.php?id=${myFilialId}`);
            const data = await res.json();
            
            if (data.success && data.filial) {
                myFilialCity = data.filial.Ciudad; // "Madrid", "Barcelona", etc.
                if (titleBadge) {
                    // Actualizamos el círculo morado del título con el nombre corporativo de la filial
                    titleBadge.textContent = data.filial.Nombre; 
                }
            } else {
                if (titleBadge) titleBadge.textContent = "Sede Asignada";
            }
        } catch (error) {
            console.error("Error al cargar contexto de filial:", error);
        }
    };

    /**
     * 2. Carga de Vehículos de la Sede delegando en la capa del Controlador (VehiclesController)
     */
    const loadVehicles = async () => {
        try {
            // Importamos e instanciamos tu controlador de la arquitectura limpia de manera segura
            const { VehiclesController } = await import('../../Controllers/VehiclesController.js');
            const vehiclesController = new VehiclesController();
            
            // Invocamos el método del controlador pasándole el id de la filial
            const vehiculosData = await vehiclesController.renderVehicleList(myFilialId);
            
            // Verificamos si la respuesta viene envuelta en un objeto estructurado o como array puro
            if (vehiculosData && vehiculosData.success) {
                filialVehicles = vehiculosData.vehiculos;
            } else if (Array.isArray(vehiculosData)) {
                filialVehicles = vehiculosData;
            } else if (vehiculosData && Array.isArray(vehiculosData.vehiculos)) {
                filialVehicles = vehiculosData.vehiculos;
            } else {
                filialVehicles = [];
            }
            
            renderVehicles(filialVehicles); 
        } catch (error) {
            console.error("Error al cargar vehículos mediante el Caso de Uso:", error);
            if (grid) {
                grid.innerHTML = `
                    <div class="col-span-full py-20 text-center text-red-500">
                        <i class="ri-error-warning-line text-5xl mb-2"></i>
                        <p class="font-bold uppercase tracking-widest text-xs">Error al sincronizar el catálogo con la base de datos</p>
                    </div>`;
            }
        }
    };

    /**
     * 3. Lógica de Filtrado por Buscador de Texto (Filtra sobre los vehículos de la Sede)
     */
    const applyFilters = () => {
        const searchTerm = searchInput ? searchInput.value.toLowerCase().trim() : '';

        const filtered = filialVehicles.filter(v => {
            return v.Marca.toLowerCase().includes(searchTerm) || 
                   v.Modelo.toLowerCase().includes(searchTerm);
        });

        renderVehicles(filtered);
    };

    /**
     * 4. Renderizado de Tarjetas Nativo (Mantiene tus clases y estructura CSS intactas)
     */
    const renderVehicles = (vehiculos) => {
        if (!grid) return;
        
        if (vehiculos.length === 0) {
            grid.innerHTML = `
                <div class="col-span-full py-20 text-center animate-fade-in">
                    <i class="ri-search-2-line text-6xl text-slate-200"></i>
                    <p class="text-slate-400 font-bold mt-4 uppercase tracking-widest">No se encontraron vehículos en esta sede</p>
                </div>`;
            return;
        }

        // Tu bucle map nativo y limpio
        grid.innerHTML = vehiculos.map(v => {
            return `
            <div class="bg-white rounded-[2.5rem] overflow-hidden shadow-lg border border-slate-50 group flex flex-col h-full animate-fade-in">
                <div class="relative h-56 overflow-hidden bg-slate-100">
                    <img src="${v.imagenRuta}" 
                         alt="${v.Marca}" 
                         onerror="this.src='../../public/vehicles_images/car.png'"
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
     * 5. Listeners de Eventos y Modales
     */
    searchInput?.addEventListener('input', applyFilters);

    if (btnOpen) {
        btnOpen.onclick = () => {
            if (form) form.reset();
            document.getElementById('v-id').value = '';
            document.getElementById('v-modal-title').textContent = 'Registrar Vehículo';
            
            // Inyectamos de forma oculta y automática la ciudad a la que pertenece el administrador
            const cityInput = document.getElementById('v-ciudad-automatica');
            if (cityInput) cityInput.value = myFilialCity;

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
     * 6. Envío de Formulario Seguro (Guardar / Actualizar)
     */
    if (form) {
        form.onsubmit = async (e) => {
            e.preventDefault();
            const formData = new FormData(form);
    
            // Nos aseguramos al 100% que viaja la ciudad blindada de la filial
            formData.set('ciudad', myFilialCity); 

            // Forzamos la captura manual del archivo binario del input
            if (imgInput && imgInput.files.length > 0) {
                formData.set('imagen', imgInput.files[0]);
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
                    
                    // Limpieza preventiva tras el éxito
                    form.reset();
                    if (preview) { preview.src = ''; preview.classList.add('hidden'); }
                    if (placeholder) placeholder.classList.remove('hidden');
                    
                    alert("¡Vehículo guardado correctamente en tu filial!");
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
     * 7. Funciones Globales para Tarjetas (Mapeadas a window para los onclicks inline)
     */
    window.editVehicle = (id) => {
        const v = filialVehicles.find(item => item.ID == id);
        if (v && form) {
            document.getElementById('v-id').value = v.ID;
            
            const cityInput = document.getElementById('v-ciudad-automatica');
            if (cityInput) cityInput.value = myFilialCity;

            document.getElementById('v-modal-title').textContent = 'Editar Vehículo';
            
            document.getElementById('v-marca').value = v.Marca || '';
            document.getElementById('v-modelo').value = v.Modelo || '';
            document.getElementById('v-ano').value = v.Ano || '';
            document.getElementById('v-precio').value = v.Precio || '';
            document.getElementById('v-plazas').value = v.Plazas || '5';
            document.getElementById('v-transmision').value = v.Transmision || 'Manual';
            document.getElementById('v-kilometros').value = v.Kilometros || '0';
            
            if (preview) {
                preview.src = v.imagenRuta || '../../public/vehicles_images/car.png';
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

    // Confirmación de Eliminación
    document.getElementById('btn-confirm-v-delete')?.addEventListener('click', async () => {
        if (!vehicleIdToDelete) return;
        try {
            const fd = new FormData();
            fd.append('id', vehicleIdToDelete);
            fd.append('rol_solicitante', 'administrador_filial');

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

    // --- Orquestación Inicial en Cascada Segura ---
    try {
        await initFilialContext(); // 1. Recuperamos el contexto geográfico (Ciudad y Nombre de Sede)
        await loadVehicles();      // 2. Disparamos la sincronización asíncrona de los vehículos a través del Caso de Uso
    } catch (criticalError) {
        console.error("Fallo crítico en el hilo de inicialización de la flota:", criticalError);
    }
}