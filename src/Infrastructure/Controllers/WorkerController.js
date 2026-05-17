/**
 * Ubicación: src/Infrastructure/Controllers/WorkerController.js
 */

export class WorkerController {
    constructor() {
        this.apiUrl = '/AutoZenWeb/AutoZenWeb/api/routes/trabajadores';
    }
    /**
     * Obtiene la lista de todos los trabajadores
     */
    async getAllWorkers() {
        try {
            const response = await fetch(`${this.apiUrl}/getWorkers.php`);
            if (!response.ok) throw new Error('Error en la respuesta del servidor');
            return await response.json();
        } catch (error) {
            console.error("Error en WorkerController.getAllWorkers:", error);
            return [];
        }
    }

    /**
     * Añade un nuevo trabajador
     */
    async addWorker(formData) {
        try {
            const response = await fetch(`${this.apiUrl}/addWorker.php`, {
                method: 'POST',
                body: formData
            });
            return await response.json();
        } catch (error) {
            console.error("Error en WorkerController.addWorker:", error);
            return { success: false, message: "Error de conexión al añadir trabajador." };
        }
    }

    /**
     * Actualiza los datos de un trabajador existente (Gestión)
     */
    async updateWorker(formData) {
        try {
            const response = await fetch(`${this.apiUrl}/updateWorker.php`, {
                method: 'POST',
                body: formData
            });
            return await response.json();
        } catch (error) {
            console.error("Error en WorkerController.updateWorker:", error);
            return { success: false, message: "Error de conexión al actualizar trabajador." };
        }
    }

    /**
     * Actualiza el perfil del propio administrador logueado
     */
    async updateWorkerProfile(userData) {
        try {
            const currentUser = JSON.parse(sessionStorage.getItem('user'));
            
            const formData = new FormData();
            formData.append('id', currentUser.id);
            formData.append('nombre', userData.nombre);
            formData.append('apellidos', userData.apellidos);
            formData.append('password', userData.password || "");
            formData.append('email', currentUser.email); 
            formData.append('rol_solicitante', currentUser.rol);

            const response = await fetch(`${this.apiUrl}/updateWorker.php`, {
                method: 'POST',
                body: formData
            });
            
            const result = await response.json();
            
            if (result.success) {
                const updatedUser = { ...currentUser, ...userData };
                delete updatedUser.password; 
                sessionStorage.setItem('user', JSON.stringify(updatedUser));
                return { success: true };
            }
            
            return { success: false, message: result.message };
        } catch (error) {
            console.error("Error en WorkerController.updateWorkerProfile:", error);
            return { success: false, message: "Error de conexión con el servidor." };
        }
    }

    /**
     * Elimina un trabajador por su ID
     */
    async deleteWorker(id) {
        try {
            const currentUser = JSON.parse(sessionStorage.getItem('user'));
            const formData = new FormData();
            formData.append('id', id);
            formData.append('rol_solicitante', currentUser.rol);

            const response = await fetch(`${this.apiUrl}/deleteWorker.php`, {
                method: 'POST',
                body: formData
            });
            return await response.json();
        } catch (error) {
            console.error("Error en WorkerController.deleteWorker:", error);
            return { success: false, message: "Error de conexión al eliminar." };
        }
    }
}