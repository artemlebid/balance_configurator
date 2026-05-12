import React from "react";
import { Alert } from "react-native";
import { fireEvent, render, waitFor } from "@testing-library/react-native";
import CharacterEditorScreen from "../src/screens/CharacterEditorScreen";

const mockUpdateCharacter = jest.fn().mockResolvedValue(undefined);
const mockDeleteCharacter = jest.fn().mockResolvedValue(undefined);
const mockAuthenticate = jest.fn().mockResolvedValue({
    success: true,
    state: "Success",
    message: "Mock biometric success",
});

jest.mock("../src/context/BalanceContext", () => ({
    useBalance: () => ({
        characters: [
            {
                id: "c1",
                name: "Warrior",
                health: 150,
                speed: 6,
                exp: 120,
                isBoss: false,
                updatedAt: new Date("2026-01-01T10:00:00"),
                syncStatus: "synced",
            },
        ],
        updateCharacter: mockUpdateCharacter,
        deleteCharacter: mockDeleteCharacter,
    }),
}));

jest.mock("../src/context/BiometricContext", () => ({
    useBiometricContext: () => ({
        isEnabled: false,
        authenticate: mockAuthenticate,
    }),
}));

describe("CharacterEditorScreen", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        jest.spyOn(Alert, "alert").mockImplementation(() => {});
    });

    test("renders character fields", () => {
        const { getByDisplayValue, getByText } = render(
            <CharacterEditorScreen
                route={{ params: { characterId: "c1" } } as any}
                navigation={{ goBack: jest.fn() } as any}
            />
        );

        expect(getByDisplayValue("Warrior")).toBeTruthy();
        expect(getByDisplayValue("150")).toBeTruthy();
        expect(getByDisplayValue("6")).toBeTruthy();
        expect(getByDisplayValue("120")).toBeTruthy();
        expect(getByText("Статус синхронізації: synced")).toBeTruthy();
    });

    test("applies DSL back to fields", async () => {
        const { getByText, getByDisplayValue } = render(
            <CharacterEditorScreen
                route={{ params: { characterId: "c1" } } as any}
                navigation={{ goBack: jest.fn() } as any}
            />
        );

        const dslInput = getByDisplayValue(
            "name = Warrior\nhealth = 150\nspeed = 6\nexp = 120\nisBoss = false"
        );

        fireEvent.changeText(
            dslInput,
            "name = Dragon Slayer\nhealth = 300\nspeed = 9\nexp = 450\nisBoss = true"
        );

        fireEvent.press(getByText("Застосувати DSL до полів"));

        await waitFor(() => {
            expect(getByDisplayValue("Dragon Slayer")).toBeTruthy();
            expect(getByDisplayValue("300")).toBeTruthy();
            expect(getByDisplayValue("9")).toBeTruthy();
            expect(getByDisplayValue("450")).toBeTruthy();
        });
    });

    test("saves updated character configuration", async () => {
        const { getByDisplayValue, getByText } = render(
            <CharacterEditorScreen
                route={{ params: { characterId: "c1" } } as any}
                navigation={{ goBack: jest.fn() } as any}
            />
        );

        fireEvent.changeText(getByDisplayValue("Warrior"), "Knight");
        fireEvent.changeText(getByDisplayValue("120"), "250");

        fireEvent.press(getByText("Зберегти конфігурацію"));

        await waitFor(() => {
            expect(mockUpdateCharacter).toHaveBeenCalledWith("c1", {
                name: "Knight",
                health: 150,
                speed: 6,
                exp: 250,
                isBoss: false,
            });
        });
    });

    test("deletes character and goes back", async () => {
        const goBack = jest.fn();

        const { getByText } = render(
            <CharacterEditorScreen
                route={{ params: { characterId: "c1" } } as any}
                navigation={{ goBack } as any}
            />
        );

        fireEvent.press(getByText("Видалити персонажа"));

        await waitFor(() => {
            expect(mockDeleteCharacter).toHaveBeenCalledWith("c1");
            expect(goBack).toHaveBeenCalled();
        });
    });

    test("does not ask biometric when biometrics are disabled", async () => {
        const { getByText } = render(
            <CharacterEditorScreen
                route={{ params: { characterId: "c1" } } as any}
                navigation={{ goBack: jest.fn() } as any}
            />
        );

        fireEvent.press(getByText("Видалити персонажа"));

        await waitFor(() => {
            expect(mockAuthenticate).not.toHaveBeenCalled();
        });
    });
});