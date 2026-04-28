/**
 * src/profile.js
 * Lógica exclusiva para la gestión del perfil de usuario.
 */

import { UserController } from './Infrastructure/Controllers/UserController.js';

// Inicializamos el controlador
const userController = new UserController();

/**
 * Función que rellena el formulario con los datos de la sesión actual.
 */
function loadUserData() {
    const user = userController.getCurrentUser();
    
    if (!user) {
        // Protección: Si no hay usuario, mandamos al login
        window.location.href = 'login.html';
        return;
    }

    // Mapeo de datos a los campos del DOM
    document.getElementById('user-id').value = user.id;
    document.getElementById('nombre').value = user.nombre;
    document.getElementById('apellidos').value = user.apellidos;
    document.getElementById('email').value = user.email;
    document.getElementById('dni').value = user.dni;
}

/**
 * Gestiona el evento de guardado del formulario.
 */
async function handleProfileUpdate(e) {
    e.preventDefault();

    // Construcción del objeto con los nuevos datos
    const updatedData = {
        id: document.getElementById('user-id').value,
        nombre: document.getElementById('nombre').value,
        apellidos: document.getElementById('apellidos').value,
        dni: document.getElementById('dni').value
    };

    // Verificamos si se ha introducido una nueva contraseña
    const newPass = document.getElementById('password').value;
    if (newPass.trim() !== '') {
        updatedData.password = newPass;
    }

    try {
        // Llamada al controlador (esto activará la redirección si tiene éxito)
        const result = await userController.updateProfile(updatedData);

        if (!result.success) {
            alert("Error al actualizar el perfil: " + result.message);
        }
    } catch (error) {
        console.error("Fallo en la actualización:", error);
        alert("Ocurrió un error inesperado al intentar guardar los cambios.");
    }
}

// --- ESCUCHADORES DE EVENTOS ---

// Cuando el DOM esté listo, cargamos los datos
document.addEventListener('DOMContentLoaded', loadUserData);

// Cuando se envíe el formulario
const profileForm = document.getElementById('profile-form');
if (profileForm) {
    profileForm.addEventListener('submit', handleProfileUpdate);
}