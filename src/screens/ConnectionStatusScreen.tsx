import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { useBalance } from "../context/BalanceContext";

export default function ConnectionStatusScreen() {
    const { socketStatus, liveEvents, simulateConnectionLoss } = useBalance();

    return (
        <View style={styles.container}>
            <Text style={styles.title}>WebSocket статус</Text>

            <View style={styles.card}>
                <Text style={styles.label}>Поточний стан з’єднання:</Text>
                <Text style={styles.status}>{socketStatus}</Text>
            </View>

            <View style={styles.card}>
                <Text style={styles.label}>Кількість отриманих live-подій:</Text>
                <Text style={styles.value}>{liveEvents.length}</Text>
            </View>

            <Pressable style={styles.button} onPress={simulateConnectionLoss}>
                <Text style={styles.buttonText}>Імітувати розрив з’єднання</Text>
            </Pressable>

            <Text style={styles.hint}>
                Після розриву MockSocket переходить у reconnecting і автоматично
                перепідключається через кілька секунд.
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        backgroundColor: "#fff",
    },
    title: {
        fontSize: 24,
        fontWeight: "700",
        marginBottom: 20,
    },
    card: {
        backgroundColor: "#f8fafc",
        borderRadius: 12,
        padding: 16,
        marginBottom: 14,
        borderWidth: 1,
        borderColor: "#e2e8f0",
    },
    label: {
        fontSize: 15,
        color: "#475569",
        marginBottom: 6,
    },
    status: {
        fontSize: 22,
        fontWeight: "700",
        color: "#2563eb",
    },
    value: {
        fontSize: 22,
        fontWeight: "700",
        color: "#16a34a",
    },
    button: {
        backgroundColor: "#dc2626",
        borderRadius: 12,
        paddingVertical: 14,
        alignItems: "center",
        marginTop: 10,
    },
    buttonText: {
        color: "#fff",
        fontWeight: "700",
        fontSize: 16,
    },
    hint: {
        marginTop: 16,
        fontSize: 14,
        lineHeight: 22,
        color: "#64748b",
    },
});