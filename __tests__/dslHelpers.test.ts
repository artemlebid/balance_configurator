import { parseDslLines, parseNumber, parseBoolean } from "../src/dsl/dslHelpers";

describe("dslHelpers", () => {
    test("parseDslLines parses key-value pairs", () => {
        const input = `health = 150
speed = 7
exp = 120
isBoss = true`;

        const result = parseDslLines(input);

        expect(result).toEqual({
            health: "150",
            speed: "7",
            exp: "120",
            isBoss: "true",
        });
    });

    test("parseNumber parses valid number", () => {
        expect(parseNumber("123", 0)).toBe(123);
    });

    test("parseNumber returns fallback on invalid input", () => {
        expect(parseNumber("abc", 10)).toBe(10);
    });

    test("parseBoolean parses true/false correctly", () => {
        expect(parseBoolean("true", false)).toBe(true);
        expect(parseBoolean("false", true)).toBe(false);
    });

    test("parseBoolean returns fallback on invalid input", () => {
        expect(parseBoolean("invalid", true)).toBe(true);
    });
});