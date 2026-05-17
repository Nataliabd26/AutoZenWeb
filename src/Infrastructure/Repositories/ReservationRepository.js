/**
 * src/Infrastructure/Repositories/ReservationRepository.js
 * Repositorio encargado de la gestión de la persistencia de Reservas.
 */

export class ReservationRepository {
    constructor() {
        this.baseUrl = '/AutoZenWeb/AutoZenWeb/api/routes/reservas/';
    }

    /**
     * Registra una nueva reserva en la base de datos.
     */
    async save(data) {
        try {
            const formData = new FormData();
            
            // Mapeo exacto para que addReservation.php reciba los campos requeridos
            formData.append('UsuarioID', data.UsuarioID);
            formData.append('VehiculoID', data.VehiculoID);
            formData.append('FechaInicio', data.FechaInicio);
            formData.append('HoraInicio', data.HoraInicio || '10:00');
            formData.append('FechaFin', data.FechaFin);
            formData.append('HoraFin', data.HoraFin || '10:00');
            formData.append('MetodoPago', data.MetodoPago);
            formData.append('ImporteTotal', data.ImporteTotal);

            if (data.NombrePagador) formData.append('NombrePagador', data.NombrePagador);
            if (data.ApellidosPagador) formData.append('ApellidosPagador', data.ApellidosPagador);

            const response = await fetch(`${this.baseUrl}addReservation.php`, {
                method: 'POST',
                body: formData 
            });

            if (!response.ok) {
                throw new Error(`Error en el servidor: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error("Error en ReservationRepository.save:", error);
            return { success: false, message: "No se pudo conectar con el servicio de reservas." };
        }
    }

    /**
     * Obtiene todas las reservas asociadas a un usuario.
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
            
            let data;
            try {
                data = JSON.parse(responseText);
            } catch (e) {
                console.error("JSON inválido al obtener reservas:", responseText);
                throw new Error("Respuesta no válida del servidor");
            }

            if (!response.ok) {
                throw new Error(`Error en la red: ${response.status}`);
            }

            return Array.isArray(data) ? data : [];

        } catch (error) {
            console.error("Error crítico en ReservationRepository.getByUserId:", error);
            throw error; 
        }
    }

    /**
     * Elimina una reserva de la base de datos de forma permanente.
     */
    async deleteReservation(reservaId) {
        try {
            const response = await fetch(`${this.baseUrl}deleteReservation.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ID: reservaId })
            });

            return await response.json();
        } catch (error) {
            console.error("Error en el repositorio al borrar:", error);
            throw error;
        }
    }

    /**
     * Actualiza los datos de una reserva existente.
     */
    async updateReservation(datosReserva) {
        try {
            const response = await fetch(`${this.baseUrl}updateReservation.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(datosReserva)
            });

            return await response.json();
        } catch (error) {
            console.error("Error en el repositorio al actualizar:", error);
            throw error;
        }
    }

    /**
     * Obtiene las fechas ocupadas para un vehículo específico.
     */
    async getOccupiedDates(vehiculoID) {
    const response = await fetch(`${this.baseUrl}getOccupiedDates.php?vehiculoID=${vehiculoID}`);
    return await response.json();
    }

    /**
     * Obtiene todas las reservas de los vehículos pertenecientes a una filial específica.
     */
    async getByFilialId(idFilial) {
        try {
            const response = await fetch(`${this.baseUrl}getReservationsByFilial.php?id_filial=${idFilial}`);
            if (!response.ok) {
                throw new Error(`Error en el servidor: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error("Error en ReservationRepository.getByFilialId:", error);
            return { success: false, message: "No se pudieron cargar las reservas de esta filial." };
        }
    }
}