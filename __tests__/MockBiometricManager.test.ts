import AsyncStorage from "@react-native-async-storage/async-storage";
import { MockBiometricManager } from "../src/biometrics/MockBiometricManager";

jest.mock("@react-native-async-storage/async-storage", () => ({
    getItem: jest.fn(),
    setItem: jest.fn(),
}));

describe("MockBiometricManager", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    test("checkAvailability returns available fingerprint by default", async () => {
        const manager = new MockBiometricManager();

        const result = await manager.checkAvailability();

        expect(result).toEqual({
            isAvailable: true,
            type: "Fingerprint",
        });
    });

    test("checkAvailability returns unavailable when mock is disabled", async () => {
        const manager = new MockBiometricManager(false, "None");

        const result = await manager.checkAvailability();

        expect(result.isAvailable).toBe(false);
        expect(result.type).toBe("None");
    });

    test("authenticate returns Success when next state is Success", async () => {
        const manager = new MockBiometricManager(true, "Fingerprint", "Success");

        const result = await manager.authenticate("Test reason");

        expect(result.success).toBe(true);
        expect(result.state).toBe("Success");
    });

    test("authenticate returns Failed when next state is Failed", async () => {
        const manager = new MockBiometricManager(true, "Fingerprint", "Failed");

        const result = await manager.authenticate("Test reason");

        expect(result.success).toBe(false);
        expect(result.state).toBe("Failed");
    });

    test("authenticate returns Unavailable when sensor is unavailable", async () => {
        const manager = new MockBiometricManager(false, "None", "Success");

        const result = await manager.authenticate("Test reason");

        expect(result.success).toBe(false);
        expect(result.state).toBe("Unavailable");
    });

    test("setNextAuthState changes next authentication result", async () => {
        const manager = new MockBiometricManager(true, "Fingerprint", "Success");

        manager.setNextAuthState("Failed");

        const result = await manager.authenticate("Test reason");

        expect(result.success).toBe(false);
        expect(result.state).toBe("Failed");
    });

    test("setMockAvailability changes availability", async () => {
        const manager = new MockBiometricManager();

        manager.setMockAvailability(false, "None");

        const result = await manager.checkAvailability();

        expect(result.isAvailable).toBe(false);
        expect(result.type).toBe("None");
    });

    test("isEnabledByUser returns true when storage contains true", async () => {
        (AsyncStorage.getItem as jest.Mock).mockResolvedValue("true");

        const manager = new MockBiometricManager();

        const result = await manager.isEnabledByUser();

        expect(result).toBe(true);
    });

    test("isEnabledByUser returns false when storage contains false", async () => {
        (AsyncStorage.getItem as jest.Mock).mockResolvedValue("false");

        const manager = new MockBiometricManager();

        const result = await manager.isEnabledByUser();

        expect(result).toBe(false);
    });

    test("setEnabledByUser saves true to storage", async () => {
        const manager = new MockBiometricManager();

        await manager.setEnabledByUser(true);

        expect(AsyncStorage.setItem).toHaveBeenCalledWith(
            "biometric_enabled",
            "true"
        );
    });

    test("setEnabledByUser saves false to storage", async () => {
        const manager = new MockBiometricManager();

        await manager.setEnabledByUser(false);

        expect(AsyncStorage.setItem).toHaveBeenCalledWith(
            "biometric_enabled",
            "false"
        );
    });

    test("authenticate success message contains reason", async () => {
        const manager = new MockBiometricManager(true, "Fingerprint", "Success");

        const result = await manager.authenticate("Delete character");

        expect(result.message).toContain("Delete character");
    });
});