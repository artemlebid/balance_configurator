import React from "react";
import { fireEvent, render, waitFor } from "@testing-library/react-native";
import LevelsScreen from "../src/screens/LevelsScreen";

const mockAddLevel = jest.fn().mockResolvedValue("l_new");

jest.mock("../src/context/BalanceContext", () => ({
    useBalance: () => ({
        levels: [
            {
                id: "l1",
                name: "Forest Ruins",
                difficulty: 2,
                recommendedPower: 80,
                hasBoss: false,
                updatedAt: new Date(),
                syncStatus: "synced",
            },
        ],
        addLevel: mockAddLevel,
        isLoading: false,
    }),
}));

describe("LevelsScreen", () => {
    test("renders level list from context", () => {
        const navigation = { navigate: jest.fn() } as any;

        const { getByText } = render(
            <LevelsScreen navigation={navigation} route={{} as any} />
        );

        expect(getByText("Forest Ruins")).toBeTruthy();
        expect(getByText("Складність: 2")).toBeTruthy();
        expect(getByText("Статус синхронізації: synced")).toBeTruthy();
    });

    test("adds level and navigates to editor", async () => {
        const navigation = { navigate: jest.fn() } as any;

        const { getByText } = render(
            <LevelsScreen navigation={navigation} route={{} as any} />
        );

        fireEvent.press(getByText("+ Додати рівень"));

        await waitFor(() => {
            expect(mockAddLevel).toHaveBeenCalled();
            expect(navigation.navigate).toHaveBeenCalledWith("LevelEditor", {
                levelId: "l_new",
            });
        });
    });
});