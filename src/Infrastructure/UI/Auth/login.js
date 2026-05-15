/**
 * src/Infrastructure/UI/Auth/login.js
 * Lógica de interfaz para la pantalla de inicio de sesión.
 */
import { UserController } from '../../Controllers/UserController.js';

// Instanciamos el controlador para gestionar la lógica de negocio
const userController = new UserController();

document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');

    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            // 1. Limpiamos cualquier sesión previa para evitar conflictos de roles
            sessionStorage.clear();

            // 2. Capturamos las credenciales
            const email = document.getElementById('email').value.trim();
            const pass = document.getElementById('password').value;

            try {
                // 3. Ejecutamos el login a través del controlador
                // (Recuerda que el Controller ya usa el Repository para buscar en ambas tablas)
                const result = await userController.handleLogin(email, pass);
                
                if (result.success) {
                    const user = result.user;
                    
                    // 4. LOG DE SEGURIDAD (Puedes quitarlo después de probar)
                    console.log("Acceso concedido. Rol:", user.rol);

                    // 5. REDIRECCIÓN INTELIGENTE
                    // Usamos los ENUM exactos de tu Base de Datos: 'administrador' y 'administrador_filial'
                    if (user.rol === 'administrador' || user.rol === 'administrador_filial') {
                        window.location.href = 'admin/index_admin.html';
                    } else {
                        // Por defecto, cualquier otro caso (como el rol 'cliente' que inyectamos) va al catálogo
                        window.location.href = 'client/index.html'; 
                    }
                } else {
                    // El mensaje viene directamente del PHP a través del Repository y el Controller
                    alert(result.message || "Credenciales incorrectas");
                }
            } catch (error) {
                console.error("Error crítico en el flujo de login:", error);
                alert("Hubo un problema al conectar con el servidor.");
            }
        });
    }
});