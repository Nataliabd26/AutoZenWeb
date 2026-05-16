/**
 * Ubicación: src/Infrastructure/Controllers/VehiclesController.js
 * Descripción: Controlador que actúa como puente entre la interfaz de usuario (UI)
 * y la capa de acceso a datos (VehicleRepository) respetando la arquitectura del proyecto.
 */

// Importamos el repositorio encargado de los accesos fetch a los endpoints PHP
import { VehicleRepository } from '../Repositories/VehicleRepository.js';

export class VehiclesController {
    
    /**
     * El constructor inicializa el repositorio asociado de forma segura
     */
    constructor() {
        this.vehicleRepository = new VehicleRepository();
    }

    /**
     * Recupera y procesa la lista de vehículos (global o filtrada por filial de forma opcional).
     * @param {string|number|null} idFilial - Identificador único de la sede/filial (Opcional)
     * @returns {Promise<Object>} Objeto estructurado con el estado de éxito y los datos recuperados
     */
    async renderVehicleList(idFilial = null) {
        try {
            let listaVehiculos;

            // DETECTOR INTELIGENTE DE FLUJO:
            if (idFilial !== null && idFilial !== undefined && idFilial !== '') {
                // Flujo Admin de Filial: Se solicita una sede concreta
                console.log(`VehiclesController: Filtrando flota para filial #${idFilial}`);
                listaVehiculos = await this.vehicleRepository.getAll(idFilial);
            } else {
                // Flujo Cliente Público (index.html) / Admin General: Catálogo completo
                console.log("VehiclesController: Cargando catálogo global de AutoZen...");
                
                // Intentamos usar el método global si tu repositorio lo implementa por separado, 
                // o pasamos null/vacío para que el PHP entienda que es la lista completa.
                if (typeof this.vehicleRepository.getAllGlobal === 'function') {
                    listaVehiculos = await this.vehicleRepository.getAllGlobal();
                } else {
                    listaVehiculos = await this.vehicleRepository.getAll(''); 
                }
            }
            
            if (listaVehiculos && Array.isArray(listaVehiculos)) {
                
                // MAPEO BLINDADO: Extraemos los datos directamente de las propiedades de la entidad 'Vehiculo'
                // y los exponemos tanto en Mayúsculas como en Minúsculas para que 'management_vehicles.js' 
                // e 'index.js' los encuentren independientemente de cómo esté redactado el template string del HTML.
                const vehiculosAdaptados = listaVehiculos.map(v => ({
                    // Mapeo tradicional en mayúsculas para la UI nativa
                    ID: v.id,
                    Marca: v.marca,
                    Modelo: v.modelo,
                    Ano: v.ano,
                    Kilometros: v.kilometros,
                    Precio: v.precio,
                    Ciudad: v.ciudad,
                    Plazas: v.plazas,
                    Transmision: v.transmision,
                    imagenRuta: v.imagenRuta,

                    // Espejo en minúsculas por si la plantilla de tarjetas de la UI usa la nomenclatura de la entidad
                    id: v.id,
                    marca: v.marca,
                    modelo: v.modelo,
                    ano: v.ano,
                    kilometros: v.kilometros,
                    precio: v.precio,
                    ciudad: v.ciudad,
                    plazas: v.plazas,
                    transmision: v.transmision
                }));

                return {
                    success: true,
                    vehiculos: vehiculosAdaptados
                };
            }
            
            return { success: false, vehiculos: [], message: "No se recibieron datos procesables del repositorio." };
            
        } catch (error) {
            console.error("Error en VehiclesController.renderVehicleList:", error);
            return { 
                success: false, 
                vehiculos: [], 
                message: "Error en el flujo de datos del controlador al sincronizar las entidades." 
            };
        }
    }
}