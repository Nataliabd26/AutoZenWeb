export class Usuario {
    constructor({ id, nombre, apellidos, email, dni, telefono = null }) {
        this.id = id;
        this.nombre = nombre;
        this.apellidos = apellidos;
        this.email = email;
        this.dni = dni;
        this.telefono = telefono;
    }

    get nombreCompleto() {
        return `${this.nombre} ${this.apellidos}`;
    }
}