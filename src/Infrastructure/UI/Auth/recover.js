/**
 * src/Infrastructure/UI/Auth/recover.js
 * Lógica para la recuperación de contraseña.
 */
import { UserController } from '../../Controllers/UserController.js';

const userController = new UserController();

document.addEventListener('DOMContentLoaded', () => {
    const recoverForm = document.getElementById('recover-form');

    if (recoverForm) {
        recoverForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const email = document.getElementById('recover-email').value;
            
            // Simulación de carga en el botón
            const btn = recoverForm.querySelector('button');
            const originalContent = btn.innerHTML;
            btn.innerHTML = `<i class="ri-loader-4-line animate-spin"></i> Enviando...`;
            btn.disabled = true;

            try {
                // Aquí llamarías a un método de tu controlador
                // const result = await userController.requestPasswordReset(email);
                
                // Simulación para visualización
                setTimeout(() => {
                    alert(`Si el correo ${email} está registrado, recibirás un enlace de recuperación en unos minutos.`);
                    window.location.href = 'login.html';
                }, 1500);

            } catch (error) {
                console.error("Error en recuperación:", error);
                alert("Hubo un problema al procesar tu solicitud.");
                btn.innerHTML = originalContent;
                btn.disabled = false;
            }
        });
    }
});