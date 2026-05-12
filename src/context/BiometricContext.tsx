import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { MockBiometricManager } from "../biometrics/MockBiometricManager";
import {
    BiometricAuthResult,
    BiometricAuthState,
    BiometricAvailability,
} from "../biometrics/biometricTypes";

type BiometricContextType = {
    authState: BiometricAuthState;
    availability: BiometricAvailability | null;
    isEnabled: boolean;
    isUnlocked: boolean;
    message: string;
    checkAvailability: () => Promise<void>;
    authenticate: (reason: string) => Promise<BiometricAuthResult>;
    setBiometricEnabled: (value: boolean) => Promise<void>;
    lockApp: () => void;
};

const BiometricContext = createContext<BiometricContextType | undefined>(
    undefined
);

export function BiometricProvider({ children }: { children: React.ReactNode }) {
    const manager = useMemo(
        () => new MockBiometricManager(true, "Fingerprint", "Success"),
        []
    );

    const [authState, setAuthState] = useState<BiometricAuthState>("Idle");
    const [availability, setAvailability] =
        useState<BiometricAvailability | null>(null);
    const [isEnabled, setIsEnabled] = useState(false);
    const [isUnlocked, setIsUnlocked] = useState(false);
    const [message, setMessage] = useState("");

    const checkAvailability = async () => {
        const result = await manager.checkAvailability();
        setAvailability(result);

        if (!result.isAvailable) {
            setAuthState("Unavailable");
            setMessage(result.reason ?? "Біометрія недоступна.");
            return;
        }

        setAuthState("Idle");
        setMessage("Біометрія доступна на пристрої.");
    };

    const loadSettings = async () => {
        const enabled = await manager.isEnabledByUser();
        setIsEnabled(enabled);
    };

    useEffect(() => {
        checkAvailability();
        loadSettings();
    }, []);

    const authenticate = async (reason: string) => {
        setAuthState("Authenticating");
        setMessage("Очікуємо підтвердження біометрії...");

        const result = await manager.authenticate(reason);

        setAuthState(result.state);
        setMessage(result.message);

        if (result.success) {
            setIsUnlocked(true);
        }

        return result;
    };

    const setBiometricEnabled = async (value: boolean) => {
        await manager.setEnabledByUser(value);
        setIsEnabled(value);
    };

    const lockApp = () => {
        setIsUnlocked(false);
        setAuthState("Idle");
        setMessage("Застосунок заблоковано.");
    };

    return (
        <BiometricContext.Provider
            value={{
                authState,
                availability,
                isEnabled,
                isUnlocked,
                message,
                checkAvailability,
                authenticate,
                setBiometricEnabled,
                lockApp,
            }}
        >
            {children}
        </BiometricContext.Provider>
    );
}

export function useBiometricContext() {
    const context = useContext(BiometricContext);

    if (!context) {
        throw new Error("useBiometricContext must be used inside BiometricProvider");
    }

    return context;
}