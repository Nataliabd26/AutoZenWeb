/**
 * Ubicación: src/Infrastructure/Controllers/FilialController.js
 */
export class FilialController {
    constructor() {
        this.apiUrl = '/AutoZenWeb/api/routes/filiales'; // Ruta desde la raíz del servidor web    
    }

    /**
     * Obtiene todas las filiales registradas en la base de datos
     */
    async getAllFiliales() {
        try {
            const response = await fetch(`${this.apiUrl}/get_all.php`);
            if (!response.ok) throw new Error('Error en la red');
            return await response.json();
        } catch (error) {
            console.error("Error al obtener filiales:", error);
            // Retorno de emergencia por si falla la API
            return [
                { id: "1", nombre: "Madrid Gran Vía" },
                { id: "2", nombre: "Barcelona Diagonal" },
                { id: "3", nombre: "Sevilla Santa Justa" }
            ];
        }
    }
}