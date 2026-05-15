/**
 * src/Infrastructure/Repositories/UserRepository.js
 * Implementación concreta del repositorio de usuarios.
 * Gestiona la comunicación con las rutas de Usuarios y Trabajadores.
 */

import { UserRepositoryInterface } from '../../Domain/Interfaces/UserRepositoryInterface.js';

export class UserRepository extends UserRepositoryInterface {
    constructor() {
        super();
        // Definimos las dos rutas base debido a tu estructura de carpetas en el backend
        this.baseUsuarios = '/AutoZenWeb/AutoZenWeb/api/routes/usuarios/';
        this.baseTrabajadores = '/AutoZenWeb/AutoZenWeb/api/routes/trabajadores/';
    }

    /**
     * Lógica de Login Híbrida:
     * Intenta autenticar primero como Cliente y luego como Trabajador.
     */
    async login(email, password) {
        try {
            // 1. Intento como CLIENTE
            const urlCli = `${this.baseUsuarios}login.php?email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`;
            const respCli = await fetch(urlCli);
            
            if (respCli.ok) {
                const dataCli = await respCli.json();
                if (dataCli.success && dataCli.user) {
                    // Normalizamos el rol ya que la tabla Usuarios no lo tiene explícito
                    return { ...dataCli.user, rol: 'cliente' };
                }
            }

            // 2. Intento como TRABAJADOR (Si el primero no tuvo éxito)
            const urlTrab = `${this.baseTrabajadores}login.php?email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`;
            const respTrab = await fetch(urlTrab);

            if (respTrab.ok) {
                const dataTrab = await respTrab.json();
                // Tu PHP de trabajadores devuelve un array [{...}] si hay éxito o [] si falla
                if (Array.isArray(dataTrab) && dataTrab.length > 0) {
                    return dataTrab[0]; // Retorna el objeto del trabajador (incluye ID, Rol, etc.)
                }
            }
            
            throw new Error("Las credenciales no coinciden con ningún usuario o trabajador registrado.");
            
        } catch (error) {
            console.error("Error en UserRepository.login:", error);
            throw error;
        }
    }

    /**
     * REGISTRO DE NUEVOS USUARIOS
     * Envía los datos mediante FormData para que $_POST en PHP los reciba correctamente.
     */
    async save(userData) {
        try {
            const formData = new FormData();
            
            // Mapeamos el objeto plano a FormData
            Object.keys(userData).forEach(key => {
                formData.append(key, userData[key]);
            });

            const response = await fetch(`${this.baseUsuarios}signup.php`, {
                method: 'POST',
                body: formData
                // No establecemos Content-Type; el navegador lo hace automáticamente con FormData
            });

            if (!response.ok) {
                throw new Error("Error en la comunicación con el servidor de registro.");
            }

            return await response.json(); 

        } catch (error) {
            console.error("Error en UserRepository.save:", error);
            return { 
                success: false, 
                message: "Error de red: no se pudo completar el registro." 
            };
        }
    }

    /**
     * ACTUALIZACIÓN DE PERFIL
     * Sigue usando JSON ya que tu modify.php está preparado para leer php://input
     */
    async update(userData) {
        try {
            // 1. Recuperamos el usuario actual de la sesión para saber su rol e ID
            const currentUser = JSON.parse(sessionStorage.getItem('user'));
        
            // 2. Decidimos la URL basándonos en el rol
            // Si el rol no es 'cliente', asumimos que es un trabajador/admin
            const esTrabajador = currentUser.rol !== 'cliente';
            const url = esTrabajador 
                ? `${this.baseTrabajadores}updateWorker.php` 
                : `${this.baseUsuarios}modify.php`;

            // 3. Tu PHP usa $_POST (via la función param()), así que enviamos FormData
            const formData = new FormData();
        
            // Metemos los datos del formulario (nombre, apellidos)
            formData.append('id', currentUser.id); // ¡Vital para el WHERE en SQL!
            formData.append('nombre', userData.nombre);
            formData.append('apellidos', userData.apellidos);
        
            // Añadimos campos que el PHP de trabajadores exige como obligatorios
            formData.append('email', currentUser.email); 
            formData.append('rol_solicitante', currentUser.rol); // Para saltar la validación de sesión

            const response = await fetch(url, {
                method: 'POST',
                body: formData
                // No ponemos Headers de Content-Type, el navegador lo hace solo con FormData
            });

            if (!response.ok) {
                throw new Error("Error al comunicar con el servidor de actualización");
            }

            return await response.json();

        } catch (error) {
            console.error("Error en UserRepository.update:", error);
            return { 
                success: false, 
                message: "Error de red: no se pudo actualizar el perfil." 
            };
        }
    }
}