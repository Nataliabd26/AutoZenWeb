import { Usuario } from '../../Domain/Entities/Usuario.js';
import { UserRepositoryInterface } from '../../Domain/Interfaces/UserRepositoryInterface.js';

export class UserRepository extends UserRepositoryInterface {
    constructor() {
        super();
        this.baseUrl = 'api/routes/usuarios/';
    }

    async login(email, password) {
        try {
            // Según login.php, recibe parámetros por GET
            const response = await fetch(`${this.baseUrl}login.php?email=${email}&password=${password}`);
            const data = await response.json();

            // El PHP devuelve un array: [] si falla, [{...}] si acierta
            if (data && data.length > 0) {
                const u = data[0];
                return new Usuario({
                    id: u.id,
                    nombre: u.nombre,
                    apellidos: u.apellidos,
                    email: u.email,
                    dni: u.dni
                });
            }
            return null;
        } catch (error) {
            console.error("Error en el repositorio de usuarios:", error);
            return null;
        }
    }
}