/**
 * src/Application/UseCases/GetUserReservations.js
 * Caso de Uso para recuperar las reservas de un usuario.
 */

export class GetUserReservations {
    constructor(reservationRepository) {
        this.reservationRepository = reservationRepository;
    }

    async execute(userId) { 
        return await this.reservationRepository.getByUserId(userId);
    }
}