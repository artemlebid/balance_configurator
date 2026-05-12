import React from "react";
import { View, Text, Pressable, StyleSheet, Switch } from "react-native";
import { useBiometricContext } from "../context/BiometricContext";

export default function SecuritySettingsScreen() {
    const {
        availability,
        isEnabled,
        authState,
        message,
        setBiometricEnabled,
        checkAvailability,
        lockApp,
    } = useBiometricContext();

    const handleToggle = async (value: boolean) => {
        await setBiometricEnabled(value);
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Безпека</Text>

            <View style={styles.card}>
                <Text style={styles.label}>Підтримуваний тип біометрії</Text>
                <Text style={styles.value}>{availability?.type ?? "Unknown"}</Text>

                <Text style={styles.label}>Доступність</Text>
                <Text style={styles.value}>
                    {availability?.isAvailable ? "Доступна" : "Недоступна"}
                </Text>

                {availability?.reason && (
                    <Text style={styles.reason}>{availability.reason}</Text>
                )}
            </View>

            <View style={styles.switchCard}>
                <View>
                    <Text style={styles.switchTitle}>Біометричний вхід</Text>
                    <Text style={styles.switchSubtitle}>
                        Дозволити вхід через Face ID / Touch ID / Fingerprint
                    </Text>
                </View>

                <Switch
                    value={isEnabled}
                    disabled={!availability?.isAvailable}
                    onValueChange={handleToggle}
                />
            </View>

            <View style={styles.card}>
                <Text style={styles.label}>Поточний стан</Text>
                <Text style={styles.value}>{authState}</Text>

                {message.length > 0 && <Text style={styles.reason}>{message}</Text>}
            </View>

            <Pressable style={styles.button} onPress={checkAvailability}>
                <Text style={styles.buttonText}>Перевірити датчик ще раз</Text>
            </Pressable>

            <Pressable style={[styles.button, styles.warningButton]} onPress={lockApp}>
                <Text style={styles.buttonText}>Заблокувати застосунок</Text>
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        backgroundColor: "#F4F7FB",
    },
    title: {
        fontSize: 28,
        fontWeight: "700",
        marginBottom: 20,
    },
    card: {
        backgroundColor: "#FFFFFF",
        borderRadius: 14,
        padding: 16,
        marginBottom: 14,
    },
    label: {
        fontSize: 14,
        color: "#6B7280",
        marginTop: 6,
    },
    value: {
        fontSize: 18,
        fontWeight: "700",
        marginTop: 2,
        color: "#111827",
    },
    reason: {
        marginTop: 10,
        fontSize: 14,
        color: "#6B7280",
        lineHeight: 20,
    },
    switchCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 14,
        padding: 16,
        marginBottom: 14,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
    },
    switchTitle: {
        fontSize: 17,
        fontWeight: "700",
        color: "#111827",
    },
    switchSubtitle: {
        fontSize: 14,
        color: "#6B7280",
        marginTop: 4,
        maxWidth: 230,
        lineHeight: 20,
    },
    button: {
        backgroundColor: "#2563EB",
        padding: 14,
        borderRadius: 12,
        alignItems: "center",
        marginTop: 8,
    },
    warningButton: {
        backgroundColor: "#F97316",
    },
    buttonText: {
        color: "#FFFFFF",
        fontWeight: "700",
        fontSize: 16,
    },
});