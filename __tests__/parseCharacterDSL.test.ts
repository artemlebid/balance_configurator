import {
    buildCharacterDSL,
    parseCharacterDSL,
} from "../src/dsl/parseCharacterDSL";

describe("parseCharacterDSL", () => {
    test("buildCharacterDSL creates correct DSL text", () => {
        const result = buildCharacterDSL({
            name: "Warrior",
            health: 150,
            speed: 6,
            exp: 120,
            isBoss: false,
        });

        expect(result).toContain("name = Warrior");
        expect(result).toContain("health = 150");
        expect(result).toContain("speed = 6");
        expect(result).toContain("exp = 120");
        expect(result).toContain("isBoss = false");
    });

    test("parseCharacterDSL updates fields from DSL", () => {
        const current = {
            name: "Warrior",
            health: 150,
            speed: 6,
            exp: 120,
            isBoss: false,
        };

        const dsl = `name = Elite Warrior
health = 220
speed = 8
exp = 350
isBoss = true`;

        const result = parseCharacterDSL(dsl, current);

        expect(result).toEqual({
            name: "Elite Warrior",
            health: 220,
            speed: 8,
            exp: 350,
            isBoss: true,
        });
    });

    test("parseCharacterDSL keeps old values for invalid number input", () => {
        const current = {
            name: "Mage",
            health: 90,
            speed: 7,
            exp: 200,
            isBoss: false,
        };

        const dsl = `health = abc
speed = ???
exp = wrong`;

        const result = parseCharacterDSL(dsl, current);

        expect(result).toEqual({
            name: "Mage",
            health: 90,
            speed: 7,
            exp: 200,
            isBoss: false,
        });
    });
});