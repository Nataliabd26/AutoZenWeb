export class FavoriteRepository {
    constructor() {
        this.baseUrl = 'http://localhost/AutoZenWeb/AutoZenWeb/api/routes/favoritos/';    
    }

    async getByUserId(userId) {
        try {
            const response = await fetch(`${this.baseUrl}getFavorites.php?UsuarioID=${userId}`);
            if (!response.ok) throw new Error(`Error 404: No se encontró getFavorites.php en ${this.baseUrl}`);
            const data = await response.json();
            return data.success ? data.favoritos : [];
        } catch (error) {
            console.error("Error en FavoriteRepository:", error);
            return [];
        }
    }

    async add(userId, vehicleId) {
        try {
            const response = await fetch(`${this.baseUrl}addFavorite.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ UsuarioID: userId, VehiculoID: vehicleId })
            });
            if (!response.ok) throw new Error("Error al llamar a addFavorite.php");
            return await response.json();
        } catch (error) {
            console.error(error);
            return { success: false };
        }
    }

    async remove(userId, vehicleId) {
        try {
            const response = await fetch(`${this.baseUrl}removeFavorite.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ UsuarioID: userId, VehiculoID: vehicleId })
            });
            return await response.json();
        } catch (error) {
            console.error(error);
            return { success: false };
        }
    }
}