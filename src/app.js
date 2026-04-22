/**
 * src/app.js
 * Se encarga de inicializar los controladores y gestionar el DOM mediante templates.
 */

import { VehiclesController } from './Infrastructure/Controllers/VehiclesController.js';
import { UserController } from './Infrastructure/Controllers/UserController.js';

const vehiclesController = new VehiclesController();
const userController = new UserController();

/**
 * Inicializa la aplicación
 */
async function init() {
    const user = userController.getCurrentUser();
    renderNavbar(user);

    const container = document.getElementById('vehicle-container');
    if (!container) return;

    try {
        const vehicles = await vehiclesController.renderVehicleList();
        container.innerHTML = ''; // Limpiar cargando

        if (!vehicles || vehicles.length === 0) {
            const emptyMsg = document.createElement('p');
            emptyMsg.className = "text-center py-10 text-slate-400 italic";
            emptyMsg.textContent = "No hay vehículos disponibles.";
            container.appendChild(emptyMsg);
            return;
        }

        const template = document.getElementById('vehicle-card-template');

        vehicles.forEach(v => {
            // Clonamos el contenido del template
            const clone = template.content.cloneNode(true);

            // Rellenamos los datos buscando por clases específicas
            clone.querySelector('.card-img').src = v.imagenRuta;
            clone.querySelector('.card-img').alt = `${v.marca} ${v.modelo}`;
            clone.querySelector('.card-transmission').textContent = v.transmision;
            clone.querySelector('.card-title').textContent = `${v.marca} ${v.modelo}`;
            clone.querySelector('.card-city').textContent = v.ciudad;
            clone.querySelector('.card-price').textContent = `${v.precio}€`;

            // Configuramos el evento del botón
            const btn = clone.querySelector('.reserve-btn');
            btn.addEventListener('click', () => handleReserve(v.id));

            // Inyectamos el clon en el contenedor
            container.appendChild(clone);
        });

    } catch (error) {
        console.error("Error:", error);
        container.innerHTML = '<p class="text-center py-10 text-red-500 font-bold">Error al conectar con el servidor.</p>';
    }
}

/**
 * Actualiza la navegación según el estado de la sesión
 */
function renderNavbar(user) {
    const authNav = document.getElementById('auth-nav');
    const userMenu = document.getElementById('user-menu-central');
    
    if (!authNav || !userMenu) return;

    if (user) {
        // 1. MOSTRAR MENÚ CENTRAL: Solo quitamos la clase 'hidden' que pusimos en el HTML
        userMenu.classList.remove('hidden');
        
        // 2. MOSTRAR SALUDO Y LOGOUT: Creamos los elementos de forma limpia
        authNav.innerHTML = ''; // Limpiamos botones de login/registro
        
        const welcome = document.createElement('span');
        welcome.className = "text-sm font-medium text-slate-600 italic";
        welcome.innerHTML = `Bienvenido, <strong>${user.nombre}</strong>`;
        
        const btnLogout = document.createElement('button');
        btnLogout.className = "bg-slate-100 text-slate-700 px-4 py-2 rounded-xl text-xs font-bold hover:bg-red-50 hover:text-red-600 transition-all";
        btnLogout.textContent = 'Cerrar Sesión';
        btnLogout.onclick = () => userController.logout();

        authNav.append(welcome, btnLogout);
    } else {
        // Si no hay usuario, nos aseguramos de que el menú central esté oculto
        userMenu.classList.add('hidden');
        
        // Mostramos botones de acceso (puedes meter esto en un template si quieres ser 100% estricto)
        authNav.innerHTML = `
            <a href="login.html" class="text-sm font-bold text-slate-600 hover:text-blue-600 px-4 py-2">Iniciar Sesión</a>
            <a href="signup.html" class="bg-slate-900 text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-blue-600 shadow-md">Registrarse</a>
        `;
    }
}

/**
 * Lógica de reserva
 */
async function handleReserve(vehicleId) {
    const user = userController.getCurrentUser();
    if (!user) {
        alert("Debes iniciar sesión.");
        window.location.href = 'login.html';
        return;
    }

    if (confirm("¿Confirmar reserva?")) {
        const reservaData = {
            UsuarioID: user.id,
            VehiculoID: vehicleId,
            FechaInicio: new Date().toISOString().split('T')[0],
            HoraInicio: "10:00:00",
            FechaFin: new Date(Date.now() + 86400000).toISOString().split('T')[0],
            HoraFin: "10:00:00",
            MetodoPago: "TARJETA",
            ImporteTotal: 100
        };

        const result = await vehiclesController.makeReservation(reservaData);
        if (result.success) {
            alert("Reserva realizada.");
            window.location.href = 'reservas.html';
        } else {
            alert("Error: " + result.message);
        }
    }
}

document.addEventListener('DOMContentLoaded', init);