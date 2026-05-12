import React from "react";
import { Alert } from "react-native";
import { fireEvent, render, waitFor } from "@testing-library/react-native";
import LevelEditorScreen from "../src/screens/LevelEditorScreen";

const mockUpdateLevel = jest.fn().mockResolvedValue(undefined);
const mockDeleteLevel = jest.fn().mockResolvedValue(undefined);

jest.mock("../src/context/BalanceContext", () => ({
    useBalance: () => ({
        levels: [
            {
                id: "l1",
                name: "Forest Ruins",
                difficulty: 2,
                recommendedPower: 80,
                hasBoss: false,
                updatedAt: new Date("2026-01-01T10:00:00"),
                syncStatus: "synced",
            },
        ],
        updateLevel: mockUpdateLevel,
        deleteLevel: mockDeleteLevel,
    }),
}));

describe("LevelEditorScreen", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        jest.spyOn(Alert, "alert").mockImplementation(() => {});
    });

    test("renders level fields", () => {
        const { getByDisplayValue, getByText } = render(
            <LevelEditorScreen
                route={{ params: { levelId: "l1" } } as any}
                navigation={{ goBack: jest.fn() } as any}
            />
        );

        expect(getByDisplayValue("Forest Ruins")).toBeTruthy();
        expect(getByDisplayValue("2")).toBeTruthy();
        expect(getByDisplayValue("80")).toBeTruthy();
        expect(getByText("Статус синхронізації: synced")).toBeTruthy();
    });

    test("applies DSL back to fields", async () => {
        const { getByText, getByDisplayValue } = render(
            <LevelEditorScreen
                route={{ params: { levelId: "l1" } } as any}
                navigation={{ goBack: jest.fn() } as any}
            />
        );

        const dslInput = getByDisplayValue(
            "name = Forest Ruins\ndifficulty = 2\nrecommendedPower = 80\nhasBoss = false"
        );

        fireEvent.changeText(
            dslInput,
            "name = Lava Arena\ndifficulty = 4\nrecommendedPower = 180\nhasBoss = true"
        );

        fireEvent.press(getByText("Застосувати DSL до полів"));

        await waitFor(() => {
            expect(getByDisplayValue("Lava Arena")).toBeTruthy();
            expect(getByDisplayValue("4")).toBeTruthy();
            expect(getByDisplayValue("180")).toBeTruthy();
        });
    });

    test("saves updated level configuration", async () => {
        const { getByDisplayValue, getByText } = render(
            <LevelEditorScreen
                route={{ params: { levelId: "l1" } } as any}
                navigation={{ goBack: jest.fn() } as any}
            />
        );

        fireEvent.changeText(getByDisplayValue("Forest Ruins"), "Dark Castle");
        fireEvent.press(getByText("Зберегти конфігурацію"));

        await waitFor(() => {
            expect(mockUpdateLevel).toHaveBeenCalledWith("l1", {
                name: "Dark Castle",
                difficulty: 2,
                recommendedPower: 80,
                hasBoss: false,
            });
        });
    });

    test("deletes level and goes back", async () => {
        const goBack = jest.fn();

        const { getByText } = render(
            <LevelEditorScreen
                route={{ params: { levelId: "l1" } } as any}
                navigation={{ goBack } as any}
            />
        );

        fireEvent.press(getByText("Видалити рівень"));

        await waitFor(() => {
            expect(mockDeleteLevel).toHaveBeenCalledWith("l1");
            expect(goBack).toHaveBeenCalled();
        });
    });
});