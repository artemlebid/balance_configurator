import { CharacterConfig } from "../models/CharacterConfig";
import { WeaponConfig } from "../models/WeaponConfig";
import { LevelConfig } from "../models/LevelConfig";

export const initialCharacters: CharacterConfig[] = [
    new CharacterConfig("c1", "Warrior", 150, 6, 120, false, new Date(), "synced"),
    new CharacterConfig("c2", "Mage", 90, 8, 200, false, new Date(), "synced"),
    new CharacterConfig("c3", "Dragon Boss", 500, 4, 900, true, new Date(), "synced"),
];

export const initialWeapons: WeaponConfig[] = [
    new WeaponConfig("w1", "Iron Sword", 35, 1, false, new Date(), "synced"),
    new WeaponConfig("w2", "Long Bow", 28, 8, true, new Date(), "synced"),
    new WeaponConfig("w3", "Plasma Cannon", 120, 10, true, new Date(), "synced"),
];

export const initialLevels: LevelConfig[] = [
    new LevelConfig("l1", "Forest Ruins", 2, 80, false, new Date(), "synced"),
    new LevelConfig("l2", "Dark Castle", 5, 200, true, new Date(), "synced"),
];