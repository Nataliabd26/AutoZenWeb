/**
 * Ubicación: src/Domain/Entities/Vehiculo.js
 * Entidad del modelo de dominio para representar un Vehículo.
 */
export class Vehiculo {
    /**
     * Constructor de la entidad utilizando desestructuración de objetos
     */
    constructor({ id, marca, modelo, ano, kilometros, precio, ciudad, plazas, transmision, imagenRuta }) {
        this.id = id;
        this.marca = marca;
        this.modelo = modelo;
        this.ano = ano;                 
        this.kilometros = kilometros;   
        this.precio = precio;
        this.ciudad = ciudad;           
        this.plazas = plazas;           
        this.transmision = transmision;
        this.imagenRuta = imagenRuta;
    }

    /**
     * calcular precio por X días
     */
    calcularPrecioTotal(dias) {
        return this.precio * dias;
    }
}