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
                const result = await userController.handleLogin(email, pass);
                
                if (result.success) {
                    const user = result.user;
                    
                    // Guardamos la sesión del usuario para usarla en las SPAs
                    sessionStorage.setItem('user', JSON.stringify(user));

                    // 4. LOG DE SEGURIDAD
                    console.log("Acceso concedido. Rol:", user.rol);

                    // 5. REDIRECCIÓN INTELIGENTE CORREGIDA
                    // Bifurcamos los accesos según el rol de la base de datos
                    if (user.rol === 'administrador') {
                        // El Administrador Global va a su propio panel
                        window.location.href = 'admin/index_admin.html';
                        
                    } else if (user.rol === 'administrador_filial') {
                        // El Administrador de Sede va a su nuevo entorno restringido
                        window.location.href = 'admin_filial/dashboard.html';
                        
                    } else {
                        // Clientes o cualquier otro rol van al catálogo público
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