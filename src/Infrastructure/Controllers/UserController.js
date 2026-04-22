/**
 * src/Infrastructure/Controllers/UserController.js
 * Controlador de Usuarios
 * Gestiona el inicio de sesión, cierre de sesión y persistencia en sessionStorage
 */

import { LoginUser } from '../../Application/UseCases/LoginUser.js';
import { UserRepository } from '../Repositories/UserRepository.js'; 

export class UserController {
    constructor() {
        const repository = new UserRepository();
        this.loginUseCase = new LoginUser(repository);
    }

    /**
     * Gestiona el proceso de autenticación
     * @param {string} email 
     * @param {string} password 
     * @returns {Object} Resultado de la operación
     */
    async handleLogin(email, password) {
        try {
            // Ejecutamos el caso de uso
            const user = await this.loginUseCase.execute(email, password);
            
            if (user) {
                // Si el usuario existe, lo persistimos en la sesión del navegador
                sessionStorage.setItem('user', JSON.stringify(user));
                console.log("Sesión iniciada para:", user.nombre);
                return { success: true, user };
            }
            
            return { success: false, message: "Credenciales inválidas. Inténtalo de nuevo." };
        } catch (error) {
            console.error("Error en handleLogin:", error);
            return { success: false, message: "Error de conexión con el servidor." };
        }
    }

    /**
     * Recupera el usuario actual desde la sesión
     * @returns {Object|null}
     */
    getCurrentUser() {
        const userJson = sessionStorage.getItem('user');
        if (!userJson) return null;
        try {
            return JSON.parse(userJson);
        } catch (e) {
            return null;
        }
    }

    /**
     * Cierra la sesión y limpia el almacenamiento
     */
    logout() {
        console.log("Cerrando sesión...");
        sessionStorage.removeItem('user');
        // Recargamos la página para que el Navbar se actualice automáticamente
        window.location.reload();
    }
}