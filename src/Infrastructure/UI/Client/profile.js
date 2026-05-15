/**
 * src/Infrastructure/UI/Client/profile.js
 * Lógica exclusiva para la gestión del perfil de usuario.
 */
import { UserController } from '../../Controllers/UserController.js';

const userController = new UserController();

/**
 * CARGA INICIAL DE DATOS
 */
function loadUserData() {
    const user = userController.getCurrentUser();
    
    // 1. Verificación de sesión
    if (!user) {
        // Salimos a la carpeta raíz de public para encontrar login.html
        window.location.href = '../login.html';
        return;
    }

    // 2. Actualizar UI del Navbar (Saludo y Logout)
    const userNameDisplay = document.getElementById('user-name-display');
    const btnLogout = document.getElementById('logout-btn');

    if (userNameDisplay) userNameDisplay.textContent = user.nombre;
    
    if (btnLogout) {
        btnLogout.onclick = (e) => {
            e.preventDefault();
            userController.logout();
        };
    }

    // 3. Mapeo de datos al formulario del perfil
    const fields = {
        'user-id': user.id,
        'nombre': user.nombre,
        'apellidos': user.apellidos,
        'email': user.email,
        'dni': user.dni
    };

    Object.entries(fields).forEach(([id, value]) => {
        const element = document.getElementById(id);
        if (element) {
            element.value = value || ''; // Evitamos "undefined" en los inputs
        }
    });
}

/**
 * GESTIÓN DE ACTUALIZACIÓN
 */
async function handleProfileUpdate(e) {
    e.preventDefault();

    // Recogemos los valores actuales de los inputs
    const updatedData = {
        id: document.getElementById('user-id').value,
        nombre: document.getElementById('nombre').value,
        apellidos: document.getElementById('apellidos').value,
        dni: document.getElementById('dni').value
    };

    // Gestión de contraseña (solo si el usuario escribe algo)
    const passwordInput = document.getElementById('password');
    if (passwordInput && passwordInput.value.trim() !== '') {
        updatedData.password = passwordInput.value.trim();
    }

    try {
        const result = await userController.updateProfile(updatedData);
        
        if (result && result.success) {
            // Si el controlador no redirige automáticamente, podemos mostrar un aviso
            console.log("Perfil actualizado con éxito");
            // Nota: El controlador suele manejar la redirección a index.html?update=success
        } else {
            alert("Error al actualizar: " + (result.message || "Inténtalo de nuevo"));
        }
    } catch (error) {
        console.error("Fallo crítico en la actualización:", error);
        alert("Hubo un problema de conexión con el servidor.");
    }
}

/**
 * INICIALIZACIÓN DE EVENTOS
 */
document.addEventListener('DOMContentLoaded', () => {
    loadUserData();

    const profileForm = document.getElementById('profile-form');
    if (profileForm) {
        profileForm.addEventListener('submit', handleProfileUpdate);
    }
});