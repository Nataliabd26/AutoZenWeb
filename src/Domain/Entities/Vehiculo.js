export class Vehiculo {
    constructor({ id, marca, modelo, precio, transmision, imagenRuta }) {
        this.id = id;
        this.marca = marca;
        this.modelo = modelo;
        this.precio = precio;
        this.transmision = transmision;
        this.imagenRuta = imagenRuta;
    }

    // Ejemplo de lógica de dominio: calcular precio por X días
    calcularPrecioTotal(dias) {
        return this.precio * dias;
    }
}