/**
 * src/Application/UseCases/GetUserReservations.js
 * Caso de Uso para recuperar las reservas de un usuario.
 */

export class GetUserReservations {
    constructor(reservationRepository) {
        this.reservationRepository = reservationRepository;
    }

    async execute(userId) { 
        // (aquí se puede añadir lógica de negocio(ej. filtrar solo reservas activas, etc.)
        return await this.reservationRepository.getByUserId(userId);
    }
}