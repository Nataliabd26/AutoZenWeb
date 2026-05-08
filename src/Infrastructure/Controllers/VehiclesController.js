// El controlador recibirá la petición de la interfaz (View), ejecutará el caso de uso y devolverá los datos listos para pintar

import { GetVehicles } from '../../Application/UseCases/GetVehicles.js';
import { CreateReservation } from '../../Application/UseCases/CreateReservation.js'; 
import { VehicleRepository } from '../Repositories/VehicleRepository.js';

export class VehiclesController {
    constructor() {
        // 1. Instanciamos el repositorio
        const repository = new VehicleRepository();
        // 2. Se lo pasamos al caso de uso (Inyección de dependencias)
        this.getVehiclesUseCase = new GetVehicles(repository);
        this.createReservationUseCase = new CreateReservation(repository); 
    }

    async renderVehicleList(idFilial = null) {
        try {
            // Llamamos al método execute del Caso de Uso
            const vehicles = await this.getVehiclesUseCase.execute(idFilial);
            return vehicles;
        } catch (error) {
            console.error("Error en VehiclesController:", error);
            return [];
        }
    }

    // Inyectamos el caso de uso de CreateReservarion
    async makeReservation(data) {
        try {
            // Llamamos al caso de uso, que a su vez llama a VehicleRepository.saveReservation
            return await this.createReservationUseCase.execute(data);
        } catch (error) {
            console.error("Error en el caso de uso de reserva:", error);
            return { success: false, message: error.message };
        }
    }
}