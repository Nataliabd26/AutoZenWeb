/**
 * src/Infrastructure/Repositories/ReservationRepository.js
 * Repositorio encargado de la gestión de la persistencia de Reservas.
 * Centraliza todas las llamadas a la API relacionadas con el ciclo de vida de una reserva.
 */

export class ReservationRepository {
    constructor() {
        // Ruta base relativa al index.html. 
        this.baseUrl = '/AutoZenWeb/AutoZenWeb/api/routes/reservas/';
    }

    /**
     * Obtiene todas las reservas asociadas a un usuario.
     * @param {number} userId - El ID del usuario logueado.
     * @returns {Promise<Array>} Lista de objetos de reserva.
     */
    async getByUserId(userId) {
        try {
            console.log("Enviando petición para UsuarioID:", userId);

            const response = await fetch(`${this.baseUrl}getUserReservations.php`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ UsuarioID: userId })
            });

            const responseText = await response.text();
            console.log("DEBUG - Respuesta bruta del servidor (get):", responseText);

            let data;
            try {
                data = JSON.parse(responseText);
            } catch (e) {
                console.error("DEBUG - JSON inválido al obtener reservas:", responseText);
                throw new Error("Respuesta no válida del servidor");
            }

            if (!response.ok) {
                throw new Error(`Error en la red: ${response.status} - ${data.error || 'Sin mensaje'}`);
            }

            if (data.error) {
                throw new Error(data.error);
            }

            return Array.isArray(data) ? data : [];

        } catch (error) {
            console.error("Error crítico en ReservationRepository.getByUserId:", error);
            throw error; 
        }
    }

    /**
     * Elimina una reserva de la base de datos de forma permanente.
     * @param {number|string} reservaId - El ID único de la reserva.
     * @returns {Promise<Object>} Resultado de la operación {success: true...}.
     */
    async deleteReservation(reservaId) {
        try {
            const response = await fetch(`${this.baseUrl}deleteReservation.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ID: reservaId })
            });

            const responseText = await response.text();
            console.log("DEBUG - Borrado respuesta bruta:", responseText);
            return JSON.parse(responseText);
        } catch (error) {
            console.error("Error en el repositorio al borrar:", error);
            throw error;
        }
    }

    /**
     * Actualiza los datos de una reserva existente.
     * @param {Object} datosReserva - Objeto con ID, FechaInicio, FechaFin, etc.
     * @returns {Promise<Object>} Respuesta del servidor.
     */
    async updateReservation(datosReserva) {
        try {
            console.log("Enviando actualización de reserva:", datosReserva);

            const response = await fetch(`${this.baseUrl}updateReservation.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(datosReserva)
            });

            const responseText = await response.text();
            console.log("DEBUG - Respuesta bruta del servidor (update):", responseText);
            
            let data;
            try {
                data = JSON.parse(responseText);
            } catch (e) {
                console.error("DEBUG - JSON inválido al actualizar:", responseText);
                throw new Error("El servidor no devolvió un JSON válido al actualizar.");
            }

            return data;
        } catch (error) {
            console.error("Error en el repositorio al actualizar:", error);
            throw error;
        }
    }
}