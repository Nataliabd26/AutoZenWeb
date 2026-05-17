/**
 * src/Application/UseCases/CreateReservation.js
 * Caso de uso para gestionar la creación de una nueva reserva.
 */
export class CreateReservation {
    /**
     * @param {ReservationRepository} reservationRepository 
     */
    constructor(reservationRepository) {
        this.reservationRepository = reservationRepository;
    }

    async execute(reservationData) {
        // 1. Validaciones de Regla de Negocio
        if (!reservationData.UsuarioID) {
            throw new Error("Se requiere estar autenticado para reservar.");
        }

        const inicio = new Date(reservationData.FechaInicio);
        const fin = new Date(reservationData.FechaFin);

        if (fin <= inicio) {
            throw new Error("La fecha de devolución debe ser posterior a la de recogida.");
        }

        // 2. Llamada al método save del repositorio de reservas
        return await this.reservationRepository.save(reservationData);
    }
}