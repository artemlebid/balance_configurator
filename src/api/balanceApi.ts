import { CharacterConfig } from "../models/CharacterConfig";
import { WeaponConfig } from "../models/WeaponConfig";
import { LevelConfig } from "../models/LevelConfig";

// Імітація затримки мережі
function delay(ms: number) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

/*
================ API CONTRACT =================

REST API (імітація)

1. GET /characters
   -> повертає список персонажів
   -> Response: CharacterConfig[]

2. PUT /characters/:id
   -> оновлює персонажа
   -> Body: Partial<CharacterConfig>
   -> Response: CharacterConfig

3. DELETE /characters/:id
   -> видаляє персонажа
   -> Response: { success: boolean }

(аналогічно для weapons і levels)

================================================
*/

export const balanceApi = {
    // ===== CHARACTERS =====
    async getCharacters(): Promise<CharacterConfig[]> {
        await delay(500);

        console.log("[API] GET /characters");

        return [];
    },

    async updateCharacter(
        id: string,
        data: Partial<CharacterConfig>
    ): Promise<CharacterConfig> {
        await delay(500);

        console.log("[API] PUT /characters/" + id, data);

        return {
            id,
            name: data.name ?? "Updated",
            health: data.health ?? 0,
            speed: data.speed ?? 0,
            exp: data.exp ?? 0,
            isBoss: data.isBoss ?? false,
            updatedAt: new Date(),
            syncStatus: "synced",
        };
    },

    async deleteCharacter(id: string): Promise<{ success: boolean }> {
        await delay(300);

        console.log("[API] DELETE /characters/" + id);

        return { success: true };
    },

    // ===== WEAPONS =====
    async getWeapons(): Promise<WeaponConfig[]> {
        await delay(500);

        console.log("[API] GET /weapons");

        return [];
    },

    async updateWeapon(
        id: string,
        data: Partial<WeaponConfig>
    ): Promise<WeaponConfig> {
        await delay(500);

        console.log("[API] PUT /weapons/" + id, data);

        return {
            id,
            title: data.title ?? "Updated",
            damage: data.damage ?? 0,
            range: data.range ?? 0,
            isRanged: data.isRanged ?? false,
            updatedAt: new Date(),
            syncStatus: "synced",
        };
    },

    async deleteWeapon(id: string): Promise<{ success: boolean }> {
        await delay(300);

        console.log("[API] DELETE /weapons/" + id);

        return { success: true };
    },

    // ===== LEVELS =====
    async getLevels(): Promise<LevelConfig[]> {
        await delay(500);

        console.log("[API] GET /levels");

        return [];
    },

    async updateLevel(
        id: string,
        data: Partial<LevelConfig>
    ): Promise<LevelConfig> {
        await delay(500);

        console.log("[API] PUT /levels/" + id, data);

        return {
            id,
            name: data.name ?? "Updated",
            difficulty: data.difficulty ?? 0,
            recommendedPower: data.recommendedPower ?? 0,
            hasBoss: data.hasBoss ?? false,
            updatedAt: new Date(),
            syncStatus: "synced",
        };
    },

    async deleteLevel(id: string): Promise<{ success: boolean }> {
        await delay(300);

        console.log("[API] DELETE /levels/" + id);

        return { success: true };
    },
};