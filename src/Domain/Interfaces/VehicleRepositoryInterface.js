export class VehicleRepositoryInterface {
    async getAll() {
        throw new Error("Método 'getAll()' debe ser implementado");
    }

    async getById(id) {
        throw new Error("Método 'getById()' debe ser implementado");
    }
}