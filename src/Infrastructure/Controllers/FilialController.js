// src/Infrastructure/Controllers/FilialController.js
export class FilialController {
    constructor() {
        this.apiUrl = '/AutoZenWeb/AutoZenWeb/api/routes/filiales'; 
    }

    async getAllFiliales() {
        try {
            const response = await fetch(`${this.apiUrl}/getFiliales.php`); 
            if (!response.ok) throw new Error('Error en la red');
            const data = await response.json();
            return data.filiales; // Retornamos el array directamente
        } catch (error) {
            console.error("Error al obtener filiales:", error);
            return []; 
        }
    }
}