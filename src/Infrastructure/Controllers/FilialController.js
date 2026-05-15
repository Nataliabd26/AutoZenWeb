// src/Infrastructure/Controllers/FilialController.js
export class FilialController {
    constructor() {
        this.apiUrl = '/AutoZenWeb/AutoZenWeb/api/routes/filiales'; 
    }

    // Obtener todas las filiales (Mantiene tu lógica original)
    async getAllFiliales() {
        try {
            const response = await fetch(`${this.apiUrl}/getFiliales.php`); 
            if (!response.ok) throw new Error('Error en la red');
            const data = await response.json();
            return data.filiales || [];
        } catch (error) {
            console.error("Error al obtener filiales:", error);
            return []; 
        }
    }

    // Guardar una nueva filial (Parámetros por GET según tu addFilial.php)
    async addFilial(filialData) {
        try {
            const params = new URLSearchParams({
                nombre: filialData.nombre,
                direccion: filialData.direccion,
                ciudad: filialData.ciudad,
                telefono: filialData.telefono
            });
            const response = await fetch(`${this.apiUrl}/addFilial.php?${params.toString()}`);
            if (!response.ok) throw new Error('Error en la red');
            return await response.json();
        } catch (error) {
            console.error("Error al añadir filial:", error);
            return { success: false, message: "Error de conexión con el servidor" };
        }
    }

    // Editar filial existente (Parámetros por POST FormData según tu editFilial.php)
    async editFilial(formData) {
        try {
            const response = await fetch(`${this.apiUrl}/editFilial.php`, {
                method: 'POST',
                body: formData
            });
            if (!response.ok) throw new Error('Error en la red');
            return await response.json();
        } catch (error) {
            console.error("Error al actualizar filial:", error);
            return { success: false, message: "Error de conexión con el servidor" };
        }
    }

    // Eliminar filial (Parámetro id por GET según tu deleteFilial.php)
    async deleteFilial(id) {
        try {
            const response = await fetch(`${this.apiUrl}/deleteFilial.php?id=${id}`);
            if (!response.ok) throw new Error('Error en la red');
            return await response.json();
        } catch (error) {
            console.error("Error al eliminar filial:", error);
            return { success: false, message: "Error de conexión con el servidor" };
        }
    }
}