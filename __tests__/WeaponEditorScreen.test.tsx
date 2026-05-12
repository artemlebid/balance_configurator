import React from "react";
import { Alert } from "react-native";
import { fireEvent, render, waitFor } from "@testing-library/react-native";
import WeaponEditorScreen from "../src/screens/WeaponEditorScreen";

const mockUpdateWeapon = jest.fn().mockResolvedValue(undefined);
const mockDeleteWeapon = jest.fn().mockResolvedValue(undefined);

jest.mock("../src/context/BalanceContext", () => ({
    useBalance: () => ({
        weapons: [
            {
                id: "w1",
                title: "Iron Sword",
                damage: 35,
                range: 1,
                isRanged: false,
                updatedAt: new Date("2026-01-01T10:00:00"),
                syncStatus: "synced",
            },
        ],
        updateWeapon: mockUpdateWeapon,
        deleteWeapon: mockDeleteWeapon,
    }),
}));

describe("WeaponEditorScreen", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        jest.spyOn(Alert, "alert").mockImplementation(() => {});
    });

    test("renders weapon fields", () => {
        const { getByDisplayValue, getByText } = render(
            <WeaponEditorScreen
                route={{ params: { weaponId: "w1" } } as any}
                navigation={{ goBack: jest.fn() } as any}
            />
        );

        expect(getByDisplayValue("Iron Sword")).toBeTruthy();
        expect(getByDisplayValue("35")).toBeTruthy();
        expect(getByDisplayValue("1")).toBeTruthy();
        expect(getByText("Статус синхронізації: synced")).toBeTruthy();
    });

    test("saves updated weapon configuration", async () => {
        const { getByDisplayValue, getByText } = render(
            <WeaponEditorScreen
                route={{ params: { weaponId: "w1" } } as any}
                navigation={{ goBack: jest.fn() } as any}
            />
        );

        fireEvent.changeText(getByDisplayValue("Iron Sword"), "Fire Bow");
        fireEvent.changeText(getByDisplayValue("35"), "60");
        fireEvent.press(getByText("Зберегти конфігурацію"));

        await waitFor(() => {
            expect(mockUpdateWeapon).toHaveBeenCalledWith("w1", {
                title: "Fire Bow",
                damage: 60,
                range: 1,
                isRanged: false,
            });
        });
    });

    test("deletes weapon and goes back", async () => {
        const goBack = jest.fn();

        const { getByText } = render(
            <WeaponEditorScreen
                route={{ params: { weaponId: "w1" } } as any}
                navigation={{ goBack } as any}
            />
        );

        fireEvent.press(getByText("Видалити зброю"));

        await waitFor(() => {
            expect(mockDeleteWeapon).toHaveBeenCalledWith("w1");
            expect(goBack).toHaveBeenCalled();
        });
    });
});