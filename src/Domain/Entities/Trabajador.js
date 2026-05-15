export class Trabajador {
    constructor(id, nombre, apellidos, email, dni, rol, id_filial, filial_nombre) {
        this.id = id;
        this.nombre = nombre;
        this.apellidos = apellidos;
        this.email = email;
        this.dni = dni;
        this.rol = rol;
        this.id_filial = id_filial;
        this.filial_nombre = filial_nombre || 'Sede Central';
    }
}