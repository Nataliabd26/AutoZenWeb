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
     * Recupera y procesa la lista de vehículos asociados a una filial específica.
     * @param {string|number} idFilial - Identificador único de la sede/filial
     * @returns {Promise<Object>} Objeto estructurado con el estado de éxito y los datos recuperados
     */
    async renderVehicleList(idFilial) {
        // Validación preventiva de seguridad
        if (!idFilial) {
            console.warn("VehiclesController: Se intentó listar vehículos sin proveer un idFilial.");
            return { success: false, vehiculos: [], message: "ID de filial no especificado." };
        }

        try {
            // Llamamos a 'getAll' que es el método real del repositorio
            const listaVehiculos = await this.vehicleRepository.getAll(idFilial);
            
            if (listaVehiculos && Array.isArray(listaVehiculos)) {
                
                // MAPEO BLINDADO: Extraemos los datos directamente de las propiedades de la entidad 'Vehiculo'
                // y los exponemos tanto en Mayúsculas como en Minúsculas para que 'management_vehicles.js' 
                // los encuentre independientemente de cómo esté redactado el template string del HTML.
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