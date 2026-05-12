import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import WeaponsScreen, { WeaponsStackParamList } from "../screens/WeaponsScreen";
import WeaponEditorScreen from "../screens/WeaponEditorScreen";

const Stack = createNativeStackNavigator<WeaponsStackParamList>();

export default function WeaponsStack() {
    return (
        <Stack.Navigator>
            <Stack.Screen
                name="WeaponsList"
                component={WeaponsScreen}
                options={{ title: "Зброя" }}
            />
            <Stack.Screen
                name="WeaponEditor"
                component={WeaponEditorScreen}
                options={{ title: "Редактор зброї" }}
            />
        </Stack.Navigator>
    );
}