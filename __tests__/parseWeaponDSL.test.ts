import {
    buildWeaponDSL,
    parseWeaponDSL,
} from "../src/dsl/parseWeaponDSL";

describe("parseWeaponDSL", () => {
    test("buildWeaponDSL creates correct DSL text", () => {
        const result = buildWeaponDSL({
            title: "Iron Sword",
            damage: 35,
            range: 1,
            isRanged: false,
        });

        expect(result).toContain("title = Iron Sword");
        expect(result).toContain("damage = 35");
        expect(result).toContain("range = 1");
        expect(result).toContain("isRanged = false");
    });

    test("parseWeaponDSL updates fields from DSL", () => {
        const current = {
            title: "Iron Sword",
            damage: 35,
            range: 1,
            isRanged: false,
        };

        const dsl = `title = Fire Bow
damage = 60
range = 9
isRanged = true`;

        const result = parseWeaponDSL(dsl, current);

        expect(result).toEqual({
            title: "Fire Bow",
            damage: 60,
            range: 9,
            isRanged: true,
        });
    });
});