import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { useBiometricContext } from "../context/BiometricContext";

export default function BiometricLockScreen() {
    const {
        authState,
        availability,
        isEnabled,
        isUnlocked,
        message,
        authenticate,
    } = useBiometricContext();

    const handleBiometricLogin = async () => {
        await authenticate("Підтвердьте вхід у конфігуратор балансу");
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Захищений вхід</Text>

            <View style={styles.card}>
                <Text style={styles.label}>Стан автентифікації:</Text>
                <Text style={styles.value}>{authState}</Text>

                <Text style={styles.label}>Тип біометрії:</Text>
                <Text style={styles.value}>{availability?.type ?? "Unknown"}</Text>

                <Text style={styles.label}>Біометрія увімкнена:</Text>
                <Text style={styles.value}>{isEnabled ? "Так" : "Ні"}</Text>

                <Text style={styles.label}>Доступ:</Text>
                <Text style={styles.value}>
                    {isUnlocked ? "Відкрито" : "Заблоковано"}
                </Text>

                {message.length > 0 && <Text style={styles.message}>{message}</Text>}
            </View>

            <Pressable
                style={[
                    styles.button,
                    (!availability?.isAvailable || !isEnabled) && styles.disabledButton,
                ]}
                disabled={!availability?.isAvailable || !isEnabled}
                onPress={handleBiometricLogin}
            >
                <Text style={styles.buttonText}>Увійти через біометрію</Text>
            </Pressable>

            {!isEnabled && (
                <Text style={styles.hint}>
                    Увімкніть біометрію на екрані налаштувань безпеки.
                </Text>
            )}

            {!availability?.isAvailable && (
                <Text style={styles.hint}>
                    Біометрія недоступна або не налаштована на пристрої.
                </Text>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        backgroundColor: "#F4F7FB",
        justifyContent: "center",
    },
    title: {
        fontSize: 28,
        fontWeight: "700",
        marginBottom: 20,
        textAlign: "center",
    },
    card: {
        backgroundColor: "#FFFFFF",
        borderRadius: 14,
        padding: 18,
        marginBottom: 20,
    },
    label: {
        fontSize: 14,
        color: "#6B7280",
        marginTop: 8,
    },
    value: {
        fontSize: 18,
        fontWeight: "700",
        color: "#111827",
        marginTop: 2,
    },
    message: {
        marginTop: 16,
        fontSize: 15,
        color: "#2563EB",
        lineHeight: 22,
    },
    button: {
        backgroundColor: "#2563EB",
        padding: 14,
        borderRadius: 12,
        alignItems: "center",
    },
    disabledButton: {
        backgroundColor: "#9CA3AF",
    },
    buttonText: {
        color: "#FFFFFF",
        fontWeight: "700",
        fontSize: 16,
    },
    hint: {
        marginTop: 12,
        fontSize: 14,
        color: "#6B7280",
        textAlign: "center",
        lineHeight: 20,
    },
});