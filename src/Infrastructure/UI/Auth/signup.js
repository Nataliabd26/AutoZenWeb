import { UserController } from '../../Controllers/UserController.js';

const userController = new UserController();

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('signup-form');
    const step1 = document.getElementById('step-1');
    const step2 = document.getElementById('step-2');
    const btnNext = document.getElementById('next-step');
    const btnPrev = document.getElementById('prev-step');
    const progress = document.getElementById('progress');
    const title = document.getElementById('signup-title');
    const subtitle = document.getElementById('signup-subtitle');

    // Navegación al Paso 2
    btnNext.addEventListener('click', () => {
        const email = document.getElementById('email').value;
        const pass = document.getElementById('password').value;

        if (!email || !pass) {
            alert("Por favor, rellena los campos de acceso.");
            return;
        }

        step1.classList.add('step-hidden');
        step2.classList.remove('step-hidden');
        progress.style.width = '100%';
        title.textContent = "Datos Personales";
        subtitle.textContent = "Paso 2: Completa tu perfil";
    });

    // Volver al Paso 1
    btnPrev.addEventListener('click', () => {
        step2.classList.add('step-hidden');
        step1.classList.remove('step-hidden');
        progress.style.width = '50%';
        title.textContent = "Crea tu cuenta";
        subtitle.textContent = "Paso 1: Credenciales de acceso";
    });

    // Envío final
    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const userData = {
            email: document.getElementById('email').value,
            password: document.getElementById('password').value,
            nombre: document.getElementById('nombre').value,
            apellidos: document.getElementById('apellidos').value,
            dni: document.getElementById('dni').value,
            usuario: document.getElementById('email').value.split('@')[0], // Genera uno automático
            telefono: "000000000" // Valor por defecto o añade el input al HTML
        };

        try {
            const result = await userController.handleSignup(userData);
            if (result.success) {
                alert("¡Bienvenido a AutoZen! Cuenta creada con éxito.");
                window.location.href = 'login.html';
            } else {
                alert(result.message || "Error en el registro");
            }
        } catch (error) {
            console.error("Error crítico:", error);
        }
    });
});