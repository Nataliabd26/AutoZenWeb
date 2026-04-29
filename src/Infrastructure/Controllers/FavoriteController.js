import { FavoriteRepository } from '../Repositories/FavoriteRepository.js';

export class FavoriteController {
    constructor() {
        this.repository = new FavoriteRepository();
    }

    async toggleFavorite(userId, vehicleId, isFavorite) {
        if (isFavorite) {
            return await this.repository.remove(userId, vehicleId);
        } else {
            return await this.repository.add(userId, vehicleId);
        }
    }

    async getUserFavorites(userId) {
        return await this.repository.getByUserId(userId);
    }
}