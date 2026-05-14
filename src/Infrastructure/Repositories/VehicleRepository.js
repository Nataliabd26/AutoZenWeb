/**
 * src/Infrastructure/Repositories/VehicleRepository.js
 * Repositorio encargado de la gestión de vehículos y comunicación con la API.
 * Implementa la interfaz VehicleRepositoryInterface siguiendo Clean Architecture.
 */

import { Vehiculo } from '../../Domain/Entities/Vehiculo.js';
import { VehicleRepositoryInterface } from '../../Domain/Interfaces/VehicleRepositoryInterface.js';

export class VehicleRepository extends VehicleRepositoryInterface {
    constructor() {
        super();
        /**
         * Ruta base para las peticiones de vehículos.
         * Se asume que el archivo JS se ejecuta desde la raíz del proyecto.
         */
        this.baseUrl = '/AutoZenWeb/AutoZenWeb/api/routes/vehiculos/';    }

    /**
     * Obtiene la lista de vehículos desde el servidor.
     * @param {number|null} idFilial - ID opcional para filtrar por sede.
     * @returns {Promise<Vehiculo[]>} Array de objetos de la entidad Vehiculo.
     */
    async getAll(idFilial = null) {
        try {
            // Construimos la URL dependiendo de si hay filtro por filial o no
            const url = idFilial 
                ? `${this.baseUrl}getVehicle.php?id_filial=${idFilial}`
                : `${this.baseUrl}getVehicle.php`;

            const response = await fetch(url);
            
            if (!response.ok) {
                throw new Error(`Error en la red: ${response.status}`);
            }

            const data = await response.json();

            if (!data.success) {
                throw new Error(data.message || "Error desconocido al obtener vehículos");
            }

            /**
             * Mapeo de datos del JSON a la Entidad Vehiculo.
             * Importante: El PHP ahora devuelve la URL completa en 'imagenRuta'.
             */
            return data.vehiculos.map(v => new Vehiculo({
                id: v.ID,
                marca: v.Marca,
                modelo: v.Modelo,
                ano: v.Ano,
                kilometros: v.Kilometros,
                precio: v.Precio,
                ciudad: v.Ciudad,
                plazas: v.Plazas,
                transmision: v.Transmision,
                // Tomamos la URL cocinada directamente del PHP para evitar errores 404
                imagenRuta: v.imagenRuta 
            }));

        } catch (error) {
            console.error("Error crítico en VehicleRepository.getAll:", error);
            return [];
        }
    }

    /**
     * Registra un nuevo vehículo en el sistema.
     * @param {FormData} formData - Datos del vehículo incluyendo el archivo de imagen.
     * @returns {Promise<Object>} Resultado de la operación.
     */
    async save(formData) {
        try {
            const response = await fetch(`${this.baseUrl}addVehicleWithImage.php`, {
                method: 'POST',
                body: formData // Enviamos FormData para soportar la subida de archivos
            });
            return await response.json();
        } catch (error) {
            console.error("Error al guardar vehículo:", error);
            return { success: false, message: "Error de red al intentar registrar el vehículo." };
        }
    }

    /**
     * Elimina un vehículo validando el rol del solicitante.
     * @param {number} id - ID del vehículo a borrar.
     * @param {string} rol - Rol del usuario (ej: 'admin').
     * @param {number} idFilial - ID de la filial del administrador.
     */
    async delete(id, rol, idFilial = 0) {
        const formData = new FormData();
        formData.append('id', id);
        formData.append('rol_solicitante', rol);
        formData.append('id_filial_solicitante', idFilial);

        try {
            const response = await fetch(`${this.baseUrl}deleteVehicle.php`, {
                method: 'POST',
                body: formData
            });
            return await response.json();
        } catch (error) {
            console.error("Error al eliminar vehículo:", error);
            return { success: false, message: "Error de conexión al intentar eliminar." };
        }
    }

    /**
     * Crea una nueva reserva para un vehículo y usuario específicos.
     * @param {Object} data - Objeto con fechas, IDs y método de pago.
     */
    async saveReservation(data) {
        try {
            const formData = new FormData();
            // Mapeo exacto para que coincida con lo que espera addReservation.php
            formData.append('UsuarioID', data.UsuarioID);
            formData.append('VehiculoID', data.VehiculoID);
            formData.append('FechaInicio', data.FechaInicio);
            formData.append('HoraInicio', data.HoraInicio);
            formData.append('FechaFin', data.FechaFin);
            formData.append('HoraFin', data.HoraFin);
            formData.append('MetodoPago', data.MetodoPago);
            formData.append('ImporteTotal', data.ImporteTotal);

            const response = await fetch('api/routes/reservas/addReservation.php', {
                method: 'POST',
                body: formData
            });
            
            return await response.json();
        } catch (error) {
            console.error("Error al procesar reserva en repositorio:", error);
            return { success: false, message: "No se pudo conectar con el servicio de reservas." };
        }
    }
}