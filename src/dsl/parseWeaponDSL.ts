import { parseBoolean, parseDslLines, parseNumber } from "./dslHelpers";

export function buildWeaponDSL(weapon: {
    title: string;
    damage: number;
    range: number;
    isRanged: boolean;
}) {
    return `title = ${weapon.title}
damage = ${weapon.damage}
range = ${weapon.range}
isRanged = ${weapon.isRanged}`;
}

export function parseWeaponDSL(
    text: string,
    current: {
        title: string;
        damage: number;
        range: number;
        isRanged: boolean;
    }
) {
    const parsed = parseDslLines(text);

    return {
        title: parsed.title ?? current.title,
        damage: parseNumber(parsed.damage, current.damage),
        range: parseNumber(parsed.range, current.range),
        isRanged: parseBoolean(parsed.isRanged, current.isRanged),
    };
}