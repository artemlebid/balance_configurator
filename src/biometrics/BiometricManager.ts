import * as LocalAuthentication from "expo-local-authentication";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
    BiometricAvailability,
    BiometricAuthResult,
    BiometricType,
} from "./biometricTypes";

const BIOMETRIC_ENABLED_KEY = "biometric_enabled";

function mapBiometricType(
    types: LocalAuthentication.AuthenticationType[]
): BiometricType {
    if (types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
        return "Face ID";
    }

    if (types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
        return "Fingerprint";
    }

    if (types.includes(LocalAuthentication.AuthenticationType.IRIS)) {
        return "Fingerprint";
    }

    return "None";
}

export class BiometricManager {
    async checkAvailability(): Promise<BiometricAvailability> {
        const hasHardware = await LocalAuthentication.hasHardwareAsync();

        if (!hasHardware) {
            return {
                isAvailable: false,
                type: "None",
                reason: "На пристрої немає біометричного датчика.",
            };
        }

        const isEnrolled = await LocalAuthentication.isEnrolledAsync();

        if (!isEnrolled) {
            return {
                isAvailable: false,
                type: "None",
                reason: "Біометрія не налаштована на пристрої.",
            };
        }

        const types = await LocalAuthentication.supportedAuthenticationTypesAsync();

        return {
            isAvailable: true,
            type: mapBiometricType(types),
        };
    }

    async authenticate(reason: string): Promise<BiometricAuthResult> {
        const availability = await this.checkAvailability();

        if (!availability.isAvailable) {
            return {
                success: false,
                state: "Unavailable",
                message: availability.reason ?? "Біометрія недоступна.",
            };
        }

        try {
            const result = await LocalAuthentication.authenticateAsync({
                promptMessage: reason,
                cancelLabel: "Скасувати",
                fallbackLabel: "Використати пароль",
                disableDeviceFallback: false,
            });

            if (result.success) {
                return {
                    success: true,
                    state: "Success",
                    message: "Автентифікація успішна.",
                };
            }

            return {
                success: false,
                state: "Failed",
                message: "Автентифікацію скасовано або не пройдено.",
            };
        } catch {
            return {
                success: false,
                state: "Failed",
                message: "Сталася системна помилка біометрії.",
            };
        }
    }

    async isEnabledByUser(): Promise<boolean> {
        const value = await AsyncStorage.getItem(BIOMETRIC_ENABLED_KEY);
        return value === "true";
    }

    async setEnabledByUser(isEnabled: boolean): Promise<void> {
        await AsyncStorage.setItem(BIOMETRIC_ENABLED_KEY, String(isEnabled));
    }
}