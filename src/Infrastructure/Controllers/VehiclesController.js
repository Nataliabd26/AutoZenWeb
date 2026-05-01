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
        const formData = new FormData();
        // Añadimos cada campo al FormData
        for (const key in data) {
            formData.append(key, data[key]);
        }
    
        const response = await fetch('api/routes/reservas/addReservation.php', {
            method: 'POST',
            body: formData 
        });
        return await response.json();
    }
}