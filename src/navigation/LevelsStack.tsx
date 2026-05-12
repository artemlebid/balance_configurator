import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import LevelsScreen, { LevelsStackParamList } from "../screens/LevelsScreen";
import LevelEditorScreen from "../screens/LevelEditorScreen";

const Stack = createNativeStackNavigator<LevelsStackParamList>();

export default function LevelsStack() {
    return (
        <Stack.Navigator>
            <Stack.Screen
                name="LevelsList"
                component={LevelsScreen}
                options={{ title: "Рівні" }}
            />
            <Stack.Screen
                name="LevelEditor"
                component={LevelEditorScreen}
                options={{ title: "Редактор рівня" }}
            />
        </Stack.Navigator>
    );
}