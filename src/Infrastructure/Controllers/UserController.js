import { LoginUser } from '../../Application/UseCases/LoginUser.js';
import { UserRepository } from '../Repositories/UserRepository.js'; 

export class UserController {
    constructor() {
        const repository = new UserRepository();
        this.loginUseCase = new LoginUser(repository);
    }

    async handleLogin(email, password) {
        try {
            const user = await this.loginUseCase.execute(email, password);
            if (user) {
                sessionStorage.setItem('user', JSON.stringify(user));
                return { success: true, user };
            }
            return { success: false, message: "Credenciales inválidas" };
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
        window.location.reload();
    }
}