// Модель конфігурації персонажа в системі ігрового балансу
export class CharacterConfig {
    id: string;
    name: string;
    health: number;
    speed: number;
    exp: number;
    isBoss: boolean;
    updatedAt: Date;
    syncStatus: "pending" | "synced" | "error";

    constructor(
        id: string,
        name: string,
        health: number,
        speed: number,
        exp: number,
        isBoss: boolean,
        updatedAt: Date,
        syncStatus: "pending" | "synced" | "error" = "synced"
    ) {
        this.id = id;
        this.name = name;
        this.health = health;
        this.speed = speed;
        this.exp = exp;
        this.isBoss = isBoss;
        this.updatedAt = updatedAt;
        this.syncStatus = syncStatus;
    }
}