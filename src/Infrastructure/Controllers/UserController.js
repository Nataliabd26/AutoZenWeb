/**
 * src/Infrastructure/Controllers/UserController.js
 * Controlador encargado de la gestión de usuarios y sesiones.
 * Coordina los Casos de Uso con la persistencia en el navegador.
 */

import { LoginUser } from '../../Application/UseCases/LoginUser.js';
import { UserRepository } from '../Repositories/UserRepository.js'; 

export class UserController {
    constructor() {
        // Inicializamos el repositorio para que esté disponible en toda la clase
        this.repository = new UserRepository();
        
        // Inyectamos el repositorio en el caso de uso de Login
        this.loginUseCase = new LoginUser(this.repository);
    }

    /**
     * Gestiona el proceso de login llamando al caso de uso.
     * Si tiene éxito, guarda al usuario en sessionStorage para mantener la sesión.
     * @param {string} email 
     * @param {string} password 
     * @returns {Promise<Object>} Resultado de la operación
     */
    async handleLogin(email, password) {
        try {
            // Ejecutamos la lógica de negocio a través del Caso de Uso
            const user = await this.loginUseCase.execute(email, password);
            
            if (user) {
                // Persistimos el objeto usuario en el navegador (sessionStorage)
                sessionStorage.setItem('user', JSON.stringify(user));
                console.log("Sesión iniciada correctamente para:", user.nombre);
                return { success: true, user };
            }
            
            return { success: false, message: "Las credenciales no coinciden con nuestros registros." };
        } catch (error) {
            console.error("Error en el proceso de login:", error);
            return { success: false, message: error.message };
        }
    }

    /**
     * Recupera el usuario logueado actualmente desde el almacenamiento local.
     * @returns {Object|null} Datos del usuario o null si no hay sesión.
     */
    getCurrentUser() {
        const userJson = sessionStorage.getItem('user');
        if (!userJson) return null;
        try {
            return JSON.parse(userJson);
        } catch (e) {
            console.error("Error al parsear el usuario de la sesión:", e);
            return null;
        }
    }

    /**
     * Cierra la sesión eliminando los datos de sessionStorage y redirigiendo al inicio.
     */
    logout() {
        console.log("Cerrando sesión y limpiando datos...");
        sessionStorage.removeItem('user');
        // Redirigimos al catálogo para limpiar el estado de la interfaz
        window.location.href = 'index.html';
    }

    /**
     * Actualiza los datos del perfil del usuario.
     * Envía los cambios al repositorio y actualiza la sesión local si tiene éxito.
     * @param {Object} userData Datos a actualizar (id, nombre, apellidos, password opcional)
     * @returns {Promise<Object>} Resultado de la actualización
     */
  
async updateProfile(userData) {
    try {
        const result = await this.repository.update(userData);
        
        if (result.success) {
            // 1. Refrescamos la sesión local
            const currentUser = this.getCurrentUser();
            const updatedUser = { ...currentUser, ...userData };
            if (updatedUser.password) delete updatedUser.password;
        
            sessionStorage.setItem('user', JSON.stringify(updatedUser));
            
            // 2. Redirigimos al catálogo con un parámetro de éxito
            window.location.href = 'index.html?update=success';
            return { success: true };
        }
        
        return { success: false, message: result.message || "No se pudo actualizar el perfil." };
    } catch (error) {
        console.error("Error en updateProfile:", error);
        return { success: false, message: "Error de conexión con el servidor." };
    }
}   
}