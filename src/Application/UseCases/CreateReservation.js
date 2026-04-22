export class CreateReservation {
    constructor(vehicleRepository) {
        this.vehicleRepository = vehicleRepository;
    }

    async execute(reservationData) {
        // Aquí se puede validar que la fecha de fin no sea anterior a la de inicio
        if (!reservationData.idUsuario) {
            throw new Error("Se requiere estar autenticado para reservar.");
        }
        return await this.vehicleRepository.saveReservation(reservationData);
    }
}