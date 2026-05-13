/**
 * src/profile.js
 * Lógica exclusiva para la gestión del perfil de usuario.
 */
import { UserController } from './Infrastructure/Controllers/UserController.js';

const userController = new UserController();

function loadUserData() {
    const user = userController.getCurrentUser();
    
    if (!user) {
        window.location.href = 'login.html';
        return;
    }

    // Mapeo de datos al DOM
    const fields = {
        'user-id': user.id,
        'nombre': user.nombre,
        'apellidos': user.apellidos,
        'email': user.email,
        'dni': user.dni
    };

    Object.entries(fields).forEach(([id, value]) => {
        const element = document.getElementById(id);
        if (element) element.value = value;
    });
}

async function handleProfileUpdate(e) {
    e.preventDefault();

    const updatedData = {
        id: document.getElementById('user-id').value,
        nombre: document.getElementById('nombre').value,
        apellidos: document.getElementById('apellidos').value,
        dni: document.getElementById('dni').value
    };

    const newPass = document.getElementById('password').value;
    if (newPass && newPass.trim() !== '') {
        updatedData.password = newPass;
    }

    try {
        const result = await userController.updateProfile(updatedData);
        if (!result.success) {
            alert("Error: " + result.message);
        }
        // Nota: El controlador suele redirigir solo si success es true
    } catch (error) {
        console.error("Fallo en la actualización:", error);
    }
}

document.addEventListener('DOMContentLoaded', loadUserData);

const profileForm = document.getElementById('profile-form');
if (profileForm) {
    profileForm.addEventListener('submit', handleProfileUpdate);
}