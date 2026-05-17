/**
 * src/Domain/Interfaces/UserRepositoryInterface.js
 * Interfaz para el repositorio de Usuarios.
 * Define las operaciones que cualquier implementación de repositorio de usuarios debe cumplir.
 * En Clean Architecture, las interfaces no contienen lógica de implementación (como fetch).
 */

export class UserRepositoryInterface {
    
    /**
     * Define el método para iniciar sesión.
     */
    async login(email, password) {
        throw new Error("El método login(email, password) debe ser implementado.");
    }
    
    /**
     * Define el método para registrar un nuevo usuario.
     */
    async signup(userData) {
        throw new Error("El método signup(userData) debe ser implementado.");
    }

    /**
     * Define el método para actualizar los datos del perfil.
     */
    async update(userData) {
        throw new Error("El método update(userData) debe ser implementado.");
    }

    /**
     * Define el método para eliminar una cuenta de usuario.
     */
    async deleteAccount(userId) {
        throw new Error("El método deleteAccount(userId) debe ser implementado.");
    }
}