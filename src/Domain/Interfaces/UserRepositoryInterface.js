export class UserRepositoryInterface {
    async login(email, password) {
        throw new Error("Método 'login()' debe ser implementado");
    }
    async signup(userData) {
        throw new Error("Método 'signup()' debe ser implementado");
    }
}