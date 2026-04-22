export class Reserva {
    constructor({ id, idUsuario, idVehiculo, fechaInicio, fechaFin, precioTotal }) {
        this.id = id;
        this.idUsuario = idUsuario;
        this.idVehiculo = idVehiculo;
        this.fechaInicio = fechaInicio;
        this.fechaFin = fechaFin;
        this.precioTotal = precioTotal;
    }
}