export class LoginUser {
    constructor(userRepository) {
        this.userRepository = userRepository;
    }

    async execute(email, password) {
        if (!email || !password) {
            throw new Error("Email y contraseña son obligatorios");
        }
        return await this.userRepository.login(email, password);
    }
}