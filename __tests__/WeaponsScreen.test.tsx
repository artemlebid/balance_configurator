import React from "react";
import { fireEvent, render, waitFor } from "@testing-library/react-native";
import WeaponsScreen from "../src/screens/WeaponsScreen";

const mockAddWeapon = jest.fn().mockResolvedValue("w_new");

jest.mock("../src/context/BalanceContext", () => ({
    useBalance: () => ({
        weapons: [
            {
                id: "w1",
                title: "Iron Sword",
                damage: 35,
                range: 1,
                isRanged: false,
                updatedAt: new Date(),
                syncStatus: "synced",
            },
        ],
        addWeapon: mockAddWeapon,
        isLoading: false,
    }),
}));

describe("WeaponsScreen", () => {
    test("renders weapon list from context", () => {
        const navigation = { navigate: jest.fn() } as any;

        const { getByText } = render(
            <WeaponsScreen navigation={navigation} route={{} as any} />
        );

        expect(getByText("Iron Sword")).toBeTruthy();
        expect(getByText("Шкода: 35")).toBeTruthy();
        expect(getByText("Статус синхронізації: synced")).toBeTruthy();
    });

    test("adds weapon and navigates to editor", async () => {
        const navigation = { navigate: jest.fn() } as any;

        const { getByText } = render(
            <WeaponsScreen navigation={navigation} route={{} as any} />
        );

        fireEvent.press(getByText("+ Додати зброю"));

        await waitFor(() => {
            expect(mockAddWeapon).toHaveBeenCalled();
            expect(navigation.navigate).toHaveBeenCalledWith("WeaponEditor", {
                weaponId: "w_new",
            });
        });
    });
});