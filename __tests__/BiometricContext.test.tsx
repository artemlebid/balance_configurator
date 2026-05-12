import React from "react";
import { Text, Pressable } from "react-native";
import { render, fireEvent, waitFor } from "@testing-library/react-native";
import {
    BiometricProvider,
    useBiometricContext,
} from "../src/context/BiometricContext";

function TestComponent() {
    const {
        authState,
        availability,
        isEnabled,
        isUnlocked,
        message,
        authenticate,
        setBiometricEnabled,
        lockApp,
    } = useBiometricContext();

    return (
        <>
            <Text>state: {authState}</Text>
            <Text>type: {availability?.type ?? "none"}</Text>
            <Text>enabled: {String(isEnabled)}</Text>
            <Text>unlocked: {String(isUnlocked)}</Text>
            <Text>message: {message}</Text>

            <Pressable
                onPress={async () => {
                    await authenticate("Test auth");
                }}
            >
                <Text>auth</Text>
            </Pressable>

            <Pressable
                onPress={async () => {
                    await setBiometricEnabled(true);
                }}
            >
                <Text>enable</Text>
            </Pressable>

            <Pressable
                onPress={async () => {
                    await setBiometricEnabled(false);
                }}
            >
                <Text>disable</Text>
            </Pressable>

            <Pressable onPress={lockApp}>
                <Text>lock</Text>
            </Pressable>
        </>
    );
}

describe("BiometricContext", () => {
    test("loads availability on mount", async () => {
        const { getByText } = render(
            <BiometricProvider>
                <TestComponent />
            </BiometricProvider>
        );

        await waitFor(() => {
            expect(getByText("type: Fingerprint")).toBeTruthy();
        });
    });

    test("can enable biometrics", async () => {
        const { getByText } = render(
            <BiometricProvider>
                <TestComponent />
            </BiometricProvider>
        );

        fireEvent.press(getByText("enable"));

        await waitFor(() => {
            expect(getByText("enabled: true")).toBeTruthy();
        });
    });

    test("can disable biometrics", async () => {
        const { getByText } = render(
            <BiometricProvider>
                <TestComponent />
            </BiometricProvider>
        );

        fireEvent.press(getByText("enable"));

        await waitFor(() => {
            expect(getByText("enabled: true")).toBeTruthy();
        });

        fireEvent.press(getByText("disable"));

        await waitFor(() => {
            expect(getByText("enabled: false")).toBeTruthy();
        });
    });

    test("authenticate changes state to Authenticating", async () => {
        const { getByText } = render(
            <BiometricProvider>
                <TestComponent />
            </BiometricProvider>
        );

        fireEvent.press(getByText("auth"));

        await waitFor(() => {
            expect(getByText("state: Authenticating")).toBeTruthy();
        });
    });

    test("authenticate changes state to Success", async () => {
        const { getByText } = render(
            <BiometricProvider>
                <TestComponent />
            </BiometricProvider>
        );

        fireEvent.press(getByText("auth"));

        await waitFor(
            () => {
                expect(getByText("state: Success")).toBeTruthy();
            },
            { timeout: 3000 }
        );
    });

    test("authenticate unlocks app", async () => {
        const { getByText } = render(
            <BiometricProvider>
                <TestComponent />
            </BiometricProvider>
        );

        fireEvent.press(getByText("auth"));

        await waitFor(
            () => {
                expect(getByText("unlocked: true")).toBeTruthy();
            },
            { timeout: 3000 }
        );
    });

    test("lockApp locks application again", async () => {
        const { getByText } = render(
            <BiometricProvider>
                <TestComponent />
            </BiometricProvider>
        );

        fireEvent.press(getByText("auth"));

        await waitFor(
            () => {
                expect(getByText("unlocked: true")).toBeTruthy();
            },
            { timeout: 3000 }
        );

        fireEvent.press(getByText("lock"));

        await waitFor(() => {
            expect(getByText("unlocked: false")).toBeTruthy();
            expect(getByText("state: Idle")).toBeTruthy();
        });
    });

    test("message updates after successful auth", async () => {
        const { getByText } = render(
            <BiometricProvider>
                <TestComponent />
            </BiometricProvider>
        );

        fireEvent.press(getByText("auth"));

        await waitFor(
            () => {
                expect(getByText(/Mock біометрія успішна/)).toBeTruthy();
            },
            { timeout: 3000 }
        );
    });
});