export type ParsedDSL = Record<string, string>;

export function parseDslLines(text: string): ParsedDSL {
    const result: ParsedDSL = {};

    const lines = text
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line.length > 0);

    for (const line of lines) {
        const parts = line.split("=");

        if (parts.length !== 2) {
            continue;
        }

        const key = parts[0].trim();
        const value = parts[1].trim();

        result[key] = value;
    }

    return result;
}

export function parseNumber(value: string | undefined, fallback: number): number {
    if (value === undefined) return fallback;

    const parsed = Number(value);
    return Number.isNaN(parsed) ? fallback : parsed;
}

export function parseBoolean(value: string | undefined, fallback: boolean): boolean {
    if (value === undefined) return fallback;

    const lowered = value.toLowerCase();

    if (lowered === "true") return true;
    if (lowered === "false") return false;

    return fallback;
}