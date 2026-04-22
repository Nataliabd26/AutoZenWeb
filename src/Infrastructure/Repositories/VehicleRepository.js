// Este archivo es el que sabe que existe la carpeta "api/routes/vehiculos/getVehicle.php. 
// Pide los datos, los recibe y los convierte en objetos de la clase Vehiculo

import { Vehiculo } from '../../Domain/Entities/Vehiculo.js';
import { VehicleRepositoryInterface } from '../../Domain/Interfaces/VehicleRepositoryInterface.js';

export class VehicleRepository extends VehicleRepositoryInterface {
    constructor() {
        super();
        this.baseUrl = 'api/routes/vehiculos/';
    }

    /**
     * Obtiene vehículos, opcionalmente filtrados por filial
     */
    async getAll(idFilial = null) {
        try {
            const url = idFilial 
                ? `${this.baseUrl}getVehicle.php?id_filial=${idFilial}`
                : `${this.baseUrl}getVehicle.php`;

            const response = await fetch(url);
            const data = await response.json();

            if (!data.success) throw new Error(data.message);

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
                imagenRuta: v.imagenRuta // url completa generada por el php
            }));
        } catch (error) {
            console.error("Error cargando vehículos:", error);
            return [];
        }
    }

    /**
     * Guarda un vehículo nuevo (Soporta envío de imagen)
     */
    async save(formData) {
        try {
            // Usamos el script que acepta imágenes y POST
            const response = await fetch(`${this.baseUrl}addVehicleWithImage.php`, {
                method: 'POST',
                body: formData // Enviamos el objeto FormData directamente
            });
            return await response.json();
        } catch (error) {
            return { success: false, message: error.message };
        }
    }

    /**
     * Elimina un vehículo (Requiere rol para validación en php)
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
            return { success: false, message: error.message };
        }
    }

    /**
     * Guarda una reserva de un vehículo 
     */
    async saveReservation(data) {
    try {
        const formData = new FormData();
        // Mapeamos a los nombres exactos de addReservation.php
        formData.append('UsuarioID', data.idUsuario);
        formData.append('VehiculoID', data.idVehiculo);
        formData.append('FechaInicio', data.fechaInicio);
        formData.append('HoraInicio', data.horaInicio);
        formData.append('FechaFin', data.fechaFin);
        formData.append('HoraFin', data.horaFin);
        formData.append('MetodoPago', data.metodoPago);
        formData.append('ImporteTotal', data.precioTotal);

        const response = await fetch(`${this.baseUrl}reservas/addReservation.php`, {
            method: 'POST',
            body: formData
        });
        
        return await response.json();
    } catch (error) {
        console.error("Error al guardar reserva:", error);
        return { success: false, message: "Error de red o servidor" };
    }
}
}