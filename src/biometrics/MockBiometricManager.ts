import AsyncStorage from "@react-native-async-storage/async-storage";
import {
    BiometricAvailability,
    BiometricAuthResult,
    BiometricAuthState,
    BiometricType,
} from "./biometricTypes";

const BIOMETRIC_ENABLED_KEY = "biometric_enabled";

export class MockBiometricManager {
    private isAvailable: boolean;
    private type: BiometricType;
    private nextState: BiometricAuthState;

    constructor(
        isAvailable = true,
        type: BiometricType = "Fingerprint",
        nextState: BiometricAuthState = "Success"
    ) {
        this.isAvailable = isAvailable;
        this.type = type;
        this.nextState = nextState;
    }

    setMockAvailability(isAvailable: boolean, type: BiometricType = "None") {
        this.isAvailable = isAvailable;
        this.type = type;
    }

    setNextAuthState(state: BiometricAuthState) {
        this.nextState = state;
    }

    async checkAvailability(): Promise<BiometricAvailability> {
        if (!this.isAvailable) {
            return {
                isAvailable: false,
                type: "None",
                reason: "Mock: біометрія недоступна.",
            };
        }

        return {
            isAvailable: true,
            type: this.type,
        };
    }

    async authenticate(reason: string): Promise<BiometricAuthResult> {
        await new Promise((resolve) => setTimeout(resolve, 1000));

        if (!this.isAvailable) {
            return {
                success: false,
                state: "Unavailable",
                message: "Mock: датчик недоступний.",
            };
        }

        if (this.nextState === "Success") {
            return {
                success: true,
                state: "Success",
                message: `Mock біометрія успішна: ${reason}`,
            };
        }

        if (this.nextState === "Unavailable") {
            return {
                success: false,
                state: "Unavailable",
                message: "Mock: біометрія недоступна.",
            };
        }

        return {
            success: false,
            state: "Failed",
            message: "Mock: автентифікацію не пройдено.",
        };
    }

    async isEnabledByUser(): Promise<boolean> {
        const value = await AsyncStorage.getItem(BIOMETRIC_ENABLED_KEY);
        return value === "true";
    }

    async setEnabledByUser(isEnabled: boolean): Promise<void> {
        await AsyncStorage.setItem(BIOMETRIC_ENABLED_KEY, String(isEnabled));
    }
}