/**
 * src/Infrastructure/Controllers/UserController.js
 */
import { LoginUser } from '../../Application/UseCases/LoginUser.js';
import { UserRepository } from '../Repositories/UserRepository.js'; 

export class UserController {
    constructor() {
        this.repository = new UserRepository();
        this.loginUseCase = new LoginUser(this.repository);
    }

    /**
     * Registro de nuevo usuario (Viene del Signup por pasos)
     */
    async handleSignup(userData) {
        try {
            // El repositorio se encargará de hacer el INSERT en la tabla 'Usuarios'
            const result = await this.repository.save(userData);
            return result;
        } catch (error) {
            console.error("Error en handleSignup:", error);
            return { success: false, message: "No se pudo completar el registro." };
        }
    }

    async handleLogin(email, password) {
        try {
            const user = await this.loginUseCase.execute(email, password);
            
            if (user) {
                sessionStorage.setItem('user', JSON.stringify(user));
                return { success: true, user };
            }
            
            return { success: false, message: "Credenciales incorrectas." };
        } catch (error) {
            return { success: false, message: error.message };
        }
    }

    getCurrentUser() {
        const userJson = sessionStorage.getItem('user');
        return userJson ? JSON.parse(userJson) : null;
    }

    logout() {
        sessionStorage.removeItem('user');
        // Redirigir al nivel superior para salir de client/ o admin/
        window.location.href = '../login.html';
    }

    async updateProfile(userData) {
        try {
            const result = await this.repository.update(userData);
            if (result.success) {
                const currentUser = this.getCurrentUser();
                const updatedUser = { ...currentUser, ...userData };
                sessionStorage.setItem('user', JSON.stringify(updatedUser));
                window.location.href = 'index.html?update=success';
                return { success: true };
            }
            return { success: false, message: result.message };
        } catch (error) {
            return { success: false, message: "Error de conexión." };
        }
    }   

    async requestPasswordReset(email) {
    try {
        // Ruta actualizada apuntando a la carpeta correo
        const response = await fetch('http://localhost/AutoZenWeb/AutoZenWeb/api/routes/correo/solicitar_recuperacion.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email: email })
        });
        return await response.json();
    } catch (error) {
        console.error("Error en la petición de recuperación:", error);
        return { success: false, message: "No se pudo conectar con el servidor." };
    }
}
}