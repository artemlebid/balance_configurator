import React from "react";
import { fireEvent, render, waitFor } from "@testing-library/react-native";
import CharactersScreen from "../src/screens/CharactersScreen";

const mockAddCharacter = jest.fn().mockResolvedValue("c_new");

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
                updatedAt: new Date(),
                syncStatus: "synced",
            },
        ],
        addCharacter: mockAddCharacter,
        isLoading: false,
    }),
}));

describe("CharactersScreen", () => {
    test("renders character list from context", () => {
        const navigation = { navigate: jest.fn() } as any;

        const { getByText } = render(
            <CharactersScreen navigation={navigation} route={{} as any} />
        );

        expect(getByText("Warrior")).toBeTruthy();
        expect(getByText("HP: 150")).toBeTruthy();
        expect(getByText("Швидкість: 6")).toBeTruthy();
        expect(getByText("Досвід: 120")).toBeTruthy();
        expect(getByText("Статус синхронізації: synced")).toBeTruthy();
    });

    test("adds character and navigates to editor", async () => {
        const navigation = { navigate: jest.fn() } as any;

        const { getByText } = render(
            <CharactersScreen navigation={navigation} route={{} as any} />
        );

        fireEvent.press(getByText("+ Додати персонажа"));

        await waitFor(() => {
            expect(mockAddCharacter).toHaveBeenCalled();
            expect(navigation.navigate).toHaveBeenCalledWith("CharacterEditor", {
                characterId: "c_new",
            });
        });
    });
});