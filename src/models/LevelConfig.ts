// Модель конфігурації рівня в системі ігрового балансу
export class LevelConfig {
    id: string;
    name: string;
    difficulty: number;
    recommendedPower: number;
    hasBoss: boolean;
    updatedAt: Date;
    syncStatus: "pending" | "synced" | "error";

    constructor(
        id: string,
        name: string,
        difficulty: number,
        recommendedPower: number,
        hasBoss: boolean,
        updatedAt: Date,
        syncStatus: "pending" | "synced" | "error" = "synced"
    ) {
        this.id = id;
        this.name = name;
        this.difficulty = difficulty;
        this.recommendedPower = recommendedPower;
        this.hasBoss = hasBoss;
        this.updatedAt = updatedAt;
        this.syncStatus = syncStatus;
    }
}