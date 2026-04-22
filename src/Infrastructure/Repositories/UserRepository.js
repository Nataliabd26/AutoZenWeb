/**
 * src/Infrastructure/Controllers/UserController.js
 * Controlador encargado de la gestión de usuarios y sesiones.
 */
import { LoginUser } from '../../Application/UseCases/LoginUser.js';
import { UserRepository } from '../Repositories/UserRepository.js'; 

export class UserController {
    constructor() {
        const repository = new UserRepository();
        this.loginUseCase = new LoginUser(repository);
    }

    /**
     * Gestiona el proceso de login llamando al caso de uso.
     * Si tiene éxito, guarda al usuario en sessionStorage para mantener la sesión.
     */
    async handleLogin(email, password) {
        try {
            const user = await this.loginUseCase.execute(email, password);
            if (user) {
                // Persistimos el objeto usuario en el navegador
                sessionStorage.setItem('user', JSON.stringify(user));
                return { success: true, user };
            }
            return { success: false, message: "Las credenciales no coinciden con nuestros registros." };
        } catch (error) {
            console.error("Error en el proceso de login:", error);
            return { success: false, message: error.message };
        }
    }

    /**
     * Recupera el usuario logueado actualmente.
     */
    getCurrentUser() {
        const userJson = sessionStorage.getItem('user');
        return userJson ? JSON.parse(userJson) : null;
    }

    /**
     * Cierra la sesión eliminando los datos y refrescando la interfaz.
     */
    logout() {
        sessionStorage.removeItem('user');
        window.location.reload();
    }
}