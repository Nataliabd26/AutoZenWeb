/**
 * src/Infrastructure/Controllers/WorkerController.js
 */
import { UserRepository } from '../Repositories/UserRepository.js'; 

export class WorkerController {
    constructor() {
        // Usamos el mismo repositorio ya que este ya sabe 
        // distinguir entre bases de usuarios y trabajadores
        this.repository = new UserRepository();
    }

    /**
     * Actualiza el perfil de un trabajador o administrador
     */
    async updateWorkerProfile(userData) {
        try {
            // Llamamos al repositorio. 
            // Recuerda que el repositorio debe usar la ruta de trabajadores/updateWorker.php
            const result = await this.repository.update(userData);
            
            if (result.success) {
                // Actualizamos la sesión localmente para que los cambios se vean sin refrescar
                const currentUser = JSON.parse(sessionStorage.getItem('user'));
                const updatedUser = { ...currentUser, ...userData };
                sessionStorage.setItem('user', JSON.stringify(updatedUser));
                return { success: true };
            }
            
            return { success: false, message: result.message };
        } catch (error) {
            console.error("Error en WorkerController.updateWorkerProfile:", error);
            return { success: false, message: "Error de conexión con el servidor." };
        }
    }
}