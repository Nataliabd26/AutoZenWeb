/**
 * src/Domain/Interfaces/UserRepositoryInterface.js
 * Interfaz (Contrato) para el repositorio de Usuarios.
 * Define las operaciones que cualquier implementación de repositorio de usuarios debe cumplir.
 * En Clean Architecture, las interfaces no contienen lógica de implementación (como fetch).
 */

export class UserRepositoryInterface {
    
    /**
     * Define el método para iniciar sesión.
     * @param {string} email 
     * @param {string} password 
     * @throws {Error} Si el método no es implementado por la clase concreta.
     */
    async login(email, password) {
        throw new Error("El método login(email, password) debe ser implementado.");
    }
    
    /**
     * Define el método para registrar un nuevo usuario.
     * @param {Object} userData 
     * @throws {Error} Si el método no es implementado por la clase concreta.
     */
    async signup(userData) {
        throw new Error("El método signup(userData) debe ser implementado.");
    }

    /**
     * Define el método para actualizar los datos del perfil.
     * @param {Object} userData 
     * @throws {Error} Si el método no es implementado por la clase concreta.
     */
    async update(userData) {
        throw new Error("El método update(userData) debe ser implementado.");
    }

    /**
     * Define el método para eliminar una cuenta de usuario.
     * @param {number|string} userId 
     * @throws {Error} Si el método no es implementado por la clase concreta.
     */
    async deleteAccount(userId) {
        throw new Error("El método deleteAccount(userId) debe ser implementado.");
    }
}