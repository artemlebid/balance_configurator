import AsyncStorage from "@react-native-async-storage/async-storage";
import { CharacterConfig } from "../models/CharacterConfig";
import { WeaponConfig } from "../models/WeaponConfig";
import { LevelConfig } from "../models/LevelConfig";

const STORAGE_KEYS = {
    characters: "balance_characters",
    weapons: "balance_weapons",
    levels: "balance_levels",
};

async function saveList<T>(key: string, data: T[]): Promise<void> {
    await AsyncStorage.setItem(key, JSON.stringify(data));
}

async function readRawList<T>(key: string): Promise<T[]> {
    const raw = await AsyncStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
}

function normalizeCharacter(item: any): CharacterConfig {
    return {
        ...item,
        exp: item.exp ?? 0,
        updatedAt: new Date(item.updatedAt),
    };
}

function normalizeWeapon(item: any): WeaponConfig {
    return {
        ...item,
        updatedAt: new Date(item.updatedAt),
    };
}

function normalizeLevel(item: any): LevelConfig {
    return {
        ...item,
        updatedAt: new Date(item.updatedAt),
    };
}

async function readOneById<T extends { id: string }>(
    list: T[],
    id: string
): Promise<T | null> {
    return list.find((item) => item.id === id) ?? null;
}

export const balanceStorage = {
    // CHARACTERS
    async saveCharacters(data: CharacterConfig[]): Promise<void> {
        await saveList(STORAGE_KEYS.characters, data);
    },

    async readCharacters(): Promise<CharacterConfig[]> {
        const raw = await readRawList<CharacterConfig>(STORAGE_KEYS.characters);
        return raw.map(normalizeCharacter);
    },

    async readCharacterById(id: string): Promise<CharacterConfig | null> {
        const list = await this.readCharacters();
        return readOneById<CharacterConfig>(list, id);
    },

    async deleteCharacterById(id: string): Promise<void> {
        const list = await this.readCharacters();
        const updated = list.filter((item) => item.id !== id);
        await this.saveCharacters(updated);
    },

    // WEAPONS
    async saveWeapons(data: WeaponConfig[]): Promise<void> {
        await saveList(STORAGE_KEYS.weapons, data);
    },

    async readWeapons(): Promise<WeaponConfig[]> {
        const raw = await readRawList<WeaponConfig>(STORAGE_KEYS.weapons);
        return raw.map(normalizeWeapon);
    },

    async readWeaponById(id: string): Promise<WeaponConfig | null> {
        const list = await this.readWeapons();
        return readOneById<WeaponConfig>(list, id);
    },

    async deleteWeaponById(id: string): Promise<void> {
        const list = await this.readWeapons();
        const updated = list.filter((item) => item.id !== id);
        await this.saveWeapons(updated);
    },

    // LEVELS
    async saveLevels(data: LevelConfig[]): Promise<void> {
        await saveList(STORAGE_KEYS.levels, data);
    },

    async readLevels(): Promise<LevelConfig[]> {
        const raw = await readRawList<LevelConfig>(STORAGE_KEYS.levels);
        return raw.map(normalizeLevel);
    },

    async readLevelById(id: string): Promise<LevelConfig | null> {
        const list = await this.readLevels();
        return readOneById<LevelConfig>(list, id);
    },

    async deleteLevelById(id: string): Promise<void> {
        const list = await this.readLevels();
        const updated = list.filter((item) => item.id !== id);
        await this.saveLevels(updated);
    },
};