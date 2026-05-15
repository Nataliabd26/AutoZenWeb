/**
 * src/Infrastructure/Controllers/ReservasController.js
 */
import { CreateReservation } from '../../Application/UseCases/CreateReservation.js';
import { ReservationRepository } from '../Repositories/ReservationRepository.js';

export class ReservasController {
    constructor() {
        this.repository = new ReservationRepository();
        this.createReservationUseCase = new CreateReservation(this.repository);
    }

    // Para reservas nuevas
    async makeReservation(reservationData) {
        try {
            return await this.createReservationUseCase.execute(reservationData);
        } catch (error) {
            console.error("Error en ReservasController (make):", error);
            return { success: false, message: error.message };
        }
    }

    // Para editar reservas existentes 
    async updateReservation(reservationData) {
        try {
            // Llamamos directamente al método del repositorio que ya tenías creado
            return await this.repository.updateReservation(reservationData);
        } catch (error) {
            console.error("Error en ReservasController (update):", error);
            return { success: false, message: error.message };
        }
    }

    /*
     * Obtiene las fechas ocupadas para un vehículo específico.
     */
    async getOccupiedDates(vehiculoID) {
    return await this.repository.getOccupiedDates(vehiculoID);
    }

    /*
     * Obtiene las reservas vinculadas a una filial específica.
     */
    async getReservationsByFilial(idFilial) {
        try {
            return await this.repository.getByFilialId(idFilial);
        } catch (error) {
            console.error("Error en ReservasController (getByFilial):", error);
            return { success: false, message: error.message };
        }
    }
    
    /*
     * Elimina una reserva de manera permanente
     */
    async deleteReservation(reservaId) {
        try {
            return await this.repository.deleteReservation(reservaId);
        } catch (error) {
            console.error("Error en ReservasController (delete):", error);
            return { success: false, message: error.message };
        }
    }
}