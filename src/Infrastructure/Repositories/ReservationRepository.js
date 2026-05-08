/**
 * src/Infrastructure/Repositories/ReservationRepository.js
 * Repositorio encargado de la gestión de la persistencia de Reservas.
 */

export class ReservationRepository {
    constructor() {
        // Ruta base relativa al index.html. 
        // Si al hacer pruebas recibes errores 404, prueba a añadir una barra inicial: '/AutoZenWeb/api/routes/reservas/'
        this.baseUrl = 'api/routes/reservas/';
    }

    /**
     * Obtiene las reservas de un usuario específico.
     * Envía el UsuarioID en formato JSON.
     * @param {number} userId 
     * @returns {Promise<Array>} Lista de reservas del usuario.
     */
    async getByUserId(userId) {
        try {
            const response = await fetch(`${this.baseUrl}getUserReservations.php`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json' // Clave para que el PHP lo lea
                },
                body: JSON.stringify({ UsuarioID: userId })
            });

            // 1. DEPURACIÓN: Obtenemos el texto plano primero para ver qué llega realmente
            const responseText = await response.text();
            console.log("DEBUG - Respuesta bruta del servidor:", responseText);

            // Intentamos parsear a JSON
            let data;
            try {
                data = JSON.parse(responseText);
            } catch (e) {
                console.error("DEBUG - El servidor no devolvió JSON válido. Respuesta:", responseText);
                throw new Error("Respuesta no válida del servidor");
            }

            // 2. Validación de respuesta del servidor
            if (!response.ok) {
                throw new Error(`Error en la red: ${response.status} - ${data.error || 'Sin mensaje'}`);
            }

            // Si el PHP devuelve un error estructurado
            if (data.error) {
                throw new Error(data.error);
            }

            // Devolvemos el array de reservas
            return Array.isArray(data) ? data : [];

        } catch (error) {
            console.error("Error crítico en ReservationRepository.getByUserId:", error);
            // Al lanzar el error aquí, mis_reservas.js lo capturará y podrás verlo en consola
            throw error; 
        }
    }
}