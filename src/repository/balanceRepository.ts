import { balanceStorage } from "../storage/balanceStorage";
import { balanceApi } from "../api/balanceApi";
import { CharacterConfig } from "../models/CharacterConfig";
import { WeaponConfig } from "../models/WeaponConfig";
import { LevelConfig } from "../models/LevelConfig";
import {
    initialCharacters,
    initialWeapons,
    initialLevels,
} from "../data/mockData";

/*
Communication strategy: OFFLINE-FIRST

- App always reads from local storage first
- User changes are saved locally immediately
- Then app tries to sync changes with API
- syncStatus:
  pending -> local change not synced yet
  synced  -> synced successfully
  error   -> sync failed
*/

export const balanceRepository = {
    // =========================
    // CHARACTERS
    // =========================
    async getCharacters(): Promise<CharacterConfig[]> {
        const local = await balanceStorage.readCharacters();

        if (local.length > 0) {
            return local;
        }

        await balanceStorage.saveCharacters(initialCharacters);
        return initialCharacters;
    },

    async getCharacterById(id: string): Promise<CharacterConfig | null> {
        return balanceStorage.readCharacterById(id);
    },

    async saveCharacters(data: CharacterConfig[]): Promise<void> {
        await balanceStorage.saveCharacters(data);
    },

    async addCharacter(character: CharacterConfig): Promise<void> {
        const current = await balanceStorage.readCharacters();
        const updated = [...current, character];
        await balanceStorage.saveCharacters(updated);
    },

    async updateCharacter(
        id: string,
        data: Partial<CharacterConfig>
    ): Promise<CharacterConfig | null> {
        const current = await balanceStorage.readCharacters();
        const existing = current.find((item) => item.id === id);

        if (!existing) return null;

        const updatedLocal: CharacterConfig = {
            ...existing,
            ...data,
            updatedAt: new Date(),
            syncStatus: "pending",
        };

        const locallyUpdatedList = current.map((item) =>
            item.id === id ? updatedLocal : item
        );

        await balanceStorage.saveCharacters(locallyUpdatedList);

        try {
            const synced = await balanceApi.updateCharacter(id, updatedLocal);

            const syncedItem: CharacterConfig = {
                ...synced,
                updatedAt: new Date(synced.updatedAt),
                syncStatus: "synced",
            };

            const finalList = locallyUpdatedList.map((item) =>
                item.id === id ? syncedItem : item
            );

            await balanceStorage.saveCharacters(finalList);
            return syncedItem;
        } catch (error) {
            const erroredItem: CharacterConfig = {
                ...updatedLocal,
                syncStatus: "error",
            };

            const finalList = locallyUpdatedList.map((item) =>
                item.id === id ? erroredItem : item
            );

            await balanceStorage.saveCharacters(finalList);
            return erroredItem;
        }
    },

    async deleteCharacter(id: string): Promise<void> {
        await balanceStorage.deleteCharacterById(id);

        try {
            await balanceApi.deleteCharacter(id);
        } catch (error) {
            console.error("Failed to sync character deletion:", error);
        }
    },

    // =========================
    // WEAPONS
    // =========================
    async getWeapons(): Promise<WeaponConfig[]> {
        const local = await balanceStorage.readWeapons();

        if (local.length > 0) {
            return local;
        }

        await balanceStorage.saveWeapons(initialWeapons);
        return initialWeapons;
    },

    async getWeaponById(id: string): Promise<WeaponConfig | null> {
        return balanceStorage.readWeaponById(id);
    },

    async saveWeapons(data: WeaponConfig[]): Promise<void> {
        await balanceStorage.saveWeapons(data);
    },

    async addWeapon(weapon: WeaponConfig): Promise<void> {
        const current = await balanceStorage.readWeapons();
        const updated = [...current, weapon];
        await balanceStorage.saveWeapons(updated);
    },

    async updateWeapon(
        id: string,
        data: Partial<WeaponConfig>
    ): Promise<WeaponConfig | null> {
        const current = await balanceStorage.readWeapons();
        const existing = current.find((item) => item.id === id);

        if (!existing) return null;

        const updatedLocal: WeaponConfig = {
            ...existing,
            ...data,
            updatedAt: new Date(),
            syncStatus: "pending",
        };

        const locallyUpdatedList = current.map((item) =>
            item.id === id ? updatedLocal : item
        );

        await balanceStorage.saveWeapons(locallyUpdatedList);

        try {
            const synced = await balanceApi.updateWeapon(id, updatedLocal);

            const syncedItem: WeaponConfig = {
                ...synced,
                updatedAt: new Date(synced.updatedAt),
                syncStatus: "synced",
            };

            const finalList = locallyUpdatedList.map((item) =>
                item.id === id ? syncedItem : item
            );

            await balanceStorage.saveWeapons(finalList);
            return syncedItem;
        } catch (error) {
            const erroredItem: WeaponConfig = {
                ...updatedLocal,
                syncStatus: "error",
            };

            const finalList = locallyUpdatedList.map((item) =>
                item.id === id ? erroredItem : item
            );

            await balanceStorage.saveWeapons(finalList);
            return erroredItem;
        }
    },

    async deleteWeapon(id: string): Promise<void> {
        await balanceStorage.deleteWeaponById(id);

        try {
            await balanceApi.deleteWeapon(id);
        } catch (error) {
            console.error("Failed to sync weapon deletion:", error);
        }
    },

    // =========================
    // LEVELS
    // =========================
    async getLevels(): Promise<LevelConfig[]> {
        const local = await balanceStorage.readLevels();

        if (local.length > 0) {
            return local;
        }

        await balanceStorage.saveLevels(initialLevels);
        return initialLevels;
    },

    async getLevelById(id: string): Promise<LevelConfig | null> {
        return balanceStorage.readLevelById(id);
    },

    async saveLevels(data: LevelConfig[]): Promise<void> {
        await balanceStorage.saveLevels(data);
    },

    async addLevel(level: LevelConfig): Promise<void> {
        const current = await balanceStorage.readLevels();
        const updated = [...current, level];
        await balanceStorage.saveLevels(updated);
    },

    async updateLevel(
        id: string,
        data: Partial<LevelConfig>
    ): Promise<LevelConfig | null> {
        const current = await balanceStorage.readLevels();
        const existing = current.find((item) => item.id === id);

        if (!existing) return null;

        const updatedLocal: LevelConfig = {
            ...existing,
            ...data,
            updatedAt: new Date(),
            syncStatus: "pending",
        };

        const locallyUpdatedList = current.map((item) =>
            item.id === id ? updatedLocal : item
        );

        await balanceStorage.saveLevels(locallyUpdatedList);

        try {
            const synced = await balanceApi.updateLevel(id, updatedLocal);

            const syncedItem: LevelConfig = {
                ...synced,
                updatedAt: new Date(synced.updatedAt),
                syncStatus: "synced",
            };

            const finalList = locallyUpdatedList.map((item) =>
                item.id === id ? syncedItem : item
            );

            await balanceStorage.saveLevels(finalList);
            return syncedItem;
        } catch (error) {
            const erroredItem: LevelConfig = {
                ...updatedLocal,
                syncStatus: "error",
            };

            const finalList = locallyUpdatedList.map((item) =>
                item.id === id ? erroredItem : item
            );

            await balanceStorage.saveLevels(finalList);
            return erroredItem;
        }
    },

    async deleteLevel(id: string): Promise<void> {
        await balanceStorage.deleteLevelById(id);

        try {
            await balanceApi.deleteLevel(id);
        } catch (error) {
            console.error("Failed to sync level deletion:", error);
        }
    },
};