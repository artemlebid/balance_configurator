import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";

import HomeScreen from "../screens/HomeScreen";
import CharactersStack from "./CharactersStack";
import WeaponsStack from "./WeaponsStack";
import LevelsStack from "./LevelsStack";
import LiveEventsScreen from "../screens/LiveEventsScreen";
import ConnectionStatusScreen from "../screens/ConnectionStatusScreen";
import BiometricLockScreen from "../screens/BiometricLockScreen";
import SecuritySettingsScreen from "../screens/SecuritySettingsScreen";

export type RootTabParamList = {
    Home: undefined;
    Characters: undefined;
    Weapons: undefined;
    Levels: undefined;
    LiveEvents: undefined;
    ConnectionStatus: undefined;
    BiometricLock: undefined;
    SecuritySettings: undefined;
};

const Tab = createBottomTabNavigator<RootTabParamList>();

export default function RootTabs() {
    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                headerShown: false,
                tabBarIcon: ({ color, size }) => {
                    let iconName: keyof typeof Ionicons.glyphMap = "ellipse";

                    if (route.name === "Home") {
                        iconName = "home";
                    } else if (route.name === "Characters") {
                        iconName = "person";
                    } else if (route.name === "Weapons") {
                        iconName = "shield";
                    } else if (route.name === "Levels") {
                        iconName = "map";
                    } else if (route.name === "LiveEvents") {
                        iconName = "pulse";
                    } else if (route.name === "ConnectionStatus") {
                        iconName = "wifi";
                    } else if (route.name === "BiometricLock") {
                        iconName = "lock-closed";
                    } else if (route.name === "SecuritySettings") {
                        iconName = "shield-checkmark";
                    }

                    return <Ionicons name={iconName} size={size} color={color} />;
                },
                tabBarActiveTintColor: "#2563eb",
                tabBarInactiveTintColor: "gray",
            })}
        >
            <Tab.Screen name="Home" component={HomeScreen} options={{ title: "Головна" }} />
            <Tab.Screen name="Characters" component={CharactersStack} options={{ title: "Персонажі" }} />
            <Tab.Screen name="Weapons" component={WeaponsStack} options={{ title: "Зброя" }} />
            <Tab.Screen name="Levels" component={LevelsStack} options={{ title: "Рівні" }} />
            <Tab.Screen name="LiveEvents" component={LiveEventsScreen} options={{ title: "Live" }} />
            <Tab.Screen name="ConnectionStatus" component={ConnectionStatusScreen} options={{ title: "Socket" }} />
            <Tab.Screen name="BiometricLock" component={BiometricLockScreen} options={{ title: "Вхід" }} />
            <Tab.Screen name="SecuritySettings" component={SecuritySettingsScreen} options={{ title: "Безпека" }} />
        </Tab.Navigator>
    );
}