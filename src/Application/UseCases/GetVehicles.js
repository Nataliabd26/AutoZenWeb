// El controlador debe pasar por un caso de uso y después saltar al repositorio

// Pide al repositorio que traiga los datos
export class GetVehicles {
    constructor(vehicleRepository) {
        this.vehicleRepository = vehicleRepository;
    }

    async execute(idFilial = null) {
        // Aquí se puede añadir lógica de negocio 
        return await this.vehicleRepository.getAll(idFilial);
    }
}