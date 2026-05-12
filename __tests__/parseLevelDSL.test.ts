import {
    buildLevelDSL,
    parseLevelDSL,
} from "../src/dsl/parseLevelDSL";

describe("parseLevelDSL", () => {
    test("buildLevelDSL creates correct DSL text", () => {
        const result = buildLevelDSL({
            name: "Dark Castle",
            difficulty: 5,
            recommendedPower: 200,
            hasBoss: true,
        });

        expect(result).toContain("name = Dark Castle");
        expect(result).toContain("difficulty = 5");
        expect(result).toContain("recommendedPower = 200");
        expect(result).toContain("hasBoss = true");
    });

    test("parseLevelDSL updates fields from DSL", () => {
        const current = {
            name: "Forest Ruins",
            difficulty: 2,
            recommendedPower: 80,
            hasBoss: false,
        };

        const dsl = `name = Lava Arena
difficulty = 4
recommendedPower = 180
hasBoss = true`;

        const result = parseLevelDSL(dsl, current);

        expect(result).toEqual({
            name: "Lava Arena",
            difficulty: 4,
            recommendedPower: 180,
            hasBoss: true,
        });
    });
});