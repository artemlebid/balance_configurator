import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import CharactersScreen, {
    CharactersStackParamList,
} from "../screens/CharactersScreen";
import CharacterEditorScreen from "../screens/CharacterEditorScreen";

const Stack = createNativeStackNavigator<CharactersStackParamList>();

export default function CharactersStack() {
    return (
        <Stack.Navigator>
            <Stack.Screen
                name="CharactersList"
                component={CharactersScreen}
                options={{ title: "Персонажі" }}
            />
            <Stack.Screen
                name="CharacterEditor"
                component={CharacterEditorScreen}
                options={{ title: "Редактор персонажа" }}
            />
        </Stack.Navigator>
    );
}