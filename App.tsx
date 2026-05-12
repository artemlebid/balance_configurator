import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { BalanceProvider } from "./src/context/BalanceContext";
import { BiometricProvider, useBiometricContext } from "./src/context/BiometricContext";
import RootTabs from "./src/navigation/RootTabs";
import BiometricLockScreen from "./src/screens/BiometricLockScreen";

function AppContent() {
    const { isEnabled, isUnlocked } = useBiometricContext();

    if (isEnabled && !isUnlocked) {
        return <BiometricLockScreen />;
    }

    return (
        <NavigationContainer>
            <RootTabs />
        </NavigationContainer>
    );
}

export default function App() {
    return (
        <BiometricProvider>
            <BalanceProvider>
                <AppContent />
            </BalanceProvider>
        </BiometricProvider>
    );
}