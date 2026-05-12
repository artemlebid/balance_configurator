import { parseBoolean, parseDslLines, parseNumber } from "./dslHelpers";

type CharacterDslData = {
    name: string;
    health: number;
    speed: number;
    exp: number;
    isBoss: boolean;
};

export function buildCharacterDSL(character: CharacterDslData): string {
    return `name = ${character.name}
health = ${character.health}
speed = ${character.speed}
exp = ${character.exp}
isBoss = ${character.isBoss}`;
}

export function parseCharacterDSL(
    dslText: string,
    current: CharacterDslData
): CharacterDslData {
    const parsed = parseDslLines(dslText);

    return {
        name: parsed.name ?? current.name,
        health: parseNumber(parsed.health, current.health),
        speed: parseNumber(parsed.speed, current.speed),
        exp: parseNumber(parsed.exp, current.exp),
        isBoss: parseBoolean(parsed.isBoss, current.isBoss),
    };
}