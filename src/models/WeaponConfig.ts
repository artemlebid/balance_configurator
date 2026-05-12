// Модель конфігурації зброї в системі ігрового балансу
export class WeaponConfig {
    id: string;
    title: string;
    damage: number;
    range: number;
    isRanged: boolean;
    updatedAt: Date;
    syncStatus: "pending" | "synced" | "error";

    constructor(
        id: string,
        title: string,
        damage: number,
        range: number,
        isRanged: boolean,
        updatedAt: Date,
        syncStatus: "pending" | "synced" | "error" = "synced"
    ) {
        this.id = id;
        this.title = title;
        this.damage = damage;
        this.range = range;
        this.isRanged = isRanged;
        this.updatedAt = updatedAt;
        this.syncStatus = syncStatus;
    }
}