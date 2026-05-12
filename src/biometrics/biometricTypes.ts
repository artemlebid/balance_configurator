export type BiometricType = "Face ID" | "Touch ID" | "Fingerprint" | "None";

export type BiometricAuthState =
    | "Idle"
    | "Authenticating"
    | "Success"
    | "Failed"
    | "Unavailable";

export type BiometricAvailability = {
    isAvailable: boolean;
    type: BiometricType;
    reason?: string;
};

export type BiometricAuthResult = {
    success: boolean;
    state: BiometricAuthState;
    message: string;
};