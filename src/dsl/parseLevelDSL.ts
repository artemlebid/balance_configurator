import { parseBoolean, parseDslLines, parseNumber } from "./dslHelpers";

export function buildLevelDSL(level: {
    name: string;
    difficulty: number;
    recommendedPower: number;
    hasBoss: boolean;
}) {
    return `name = ${level.name}
difficulty = ${level.difficulty}
recommendedPower = ${level.recommendedPower}
hasBoss = ${level.hasBoss}`;
}

export function parseLevelDSL(
    text: string,
    current: {
        name: string;
        difficulty: number;
        recommendedPower: number;
        hasBoss: boolean;
    }
) {
    const parsed = parseDslLines(text);

    return {
        name: parsed.name ?? current.name,
        difficulty: parseNumber(parsed.difficulty, current.difficulty),
        recommendedPower: parseNumber(parsed.recommendedPower, current.recommendedPower),
        hasBoss: parseBoolean(parsed.hasBoss, current.hasBoss),
    };
}