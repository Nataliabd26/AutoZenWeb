/**
 * src/Infrastructure/Repositories/UserRepository.js
 * Implementación concreta del repositorio de usuarios.
 * Se comunica directamente con los scripts PHP del servidor.
 */

import { UserRepositoryInterface } from '../../Domain/Interfaces/UserRepositoryInterface.js';

export class UserRepository extends UserRepositoryInterface {
    constructor() {
        super();
        // Usamos la ruta completa para mayor seguridad en tu entorno local
        this.baseUrl = 'http://localhost/AutoZenWeb/AutoZenWeb/api/routes/usuarios/';
    }

    async login(email, password) {
        try {
            const url = `${this.baseUrl}login.php?email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`;
            const response = await fetch(url);
            
            if (!response.ok) throw new Error("Servidor no disponible");

            const data = await response.json();

            // el PHP devuelve { success: true, user: {...} }
            if (data.success && data.user) {
                return data.user;
            }
            
            // Si el PHP devuelve success: false, lanzamos el mensaje de error
            throw new Error(data.message || "Credenciales inválidas");
            
        } catch (error) {
            console.error("Error en login:", error);
            throw error; // Re-lanzamos para que el Controller lo capture
        }
    }

    /**
     * Envía los datos actualizados del perfil al servidor mediante POST y JSON.
     * @param {Object} userData Datos del usuario (id, nombre, apellidos, password)
     * @returns {Promise<Object>} Objeto con success y mensaje.
     */
    async update(userData) {
        try {
            // Realizamos la petición POST enviando un objeto JSON
            const response = await fetch(`${this.baseUrl}modify.php`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(userData)
            });

            if (!response.ok) {
                throw new Error("Error al comunicar con el servidor de actualización");
            }

            const result = await response.json();
            return result; // El PHP debe devolver { "success": true, "message": "..." }

        } catch (error) {
            console.error("Error en UserRepository.update:", error);
            return { 
                success: false, 
                message: "Error de red: no se pudo actualizar el perfil." 
            };
        }
    }

    /**
     * Método para el registro de nuevos usuarios (pendiente de implementar según necesidad)
     */
    async signup(userData) {
        // Por ahora lanzamos error para cumplir con la interfaz si no se usa
        throw new Error("Método signup() no implementado aún.");
    }
}