/**
 * Ubicación: src/Infrastructure/Controllers/VehiclesController.js
 * Controlador que actúa como puente entre la interfaz de usuario (UI)
 * y la capa de acceso a datos (VehicleRepository) 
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
     * Recupera y procesa la lista de vehículos
     */
    async renderVehicleList(idFilial = null) {
        try {
            let listaVehiculos;

            if (idFilial !== null && idFilial !== undefined && idFilial !== '') {
                // Flujo Admin de Filial: Se solicita una sede concreta
                console.log(`VehiclesController: Filtrando flota para filial #${idFilial}`);
                listaVehiculos = await this.vehicleRepository.getAll(idFilial);
            } else {
                // Flujo Cliente / Admin General: Catálogo completo
                console.log("VehiclesController: Cargando catálogo global de AutoZen...");
                if (typeof this.vehicleRepository.getAllGlobal === 'function') {
                    listaVehiculos = await this.vehicleRepository.getAllGlobal();
                } else {
                    listaVehiculos = await this.vehicleRepository.getAll(''); 
                }
            }
            
            if (listaVehiculos && Array.isArray(listaVehiculos)) {
                
                // Extraemos los datos directamente de las propiedades de la entidad 'Vehiculo'
                // y los exponemos tanto en Mayúsculas como en Minúsculas para que 'management_vehicles.js' e 'index.js' los encuentren 
                const vehiculosAdaptados = listaVehiculos.map(v => ({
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