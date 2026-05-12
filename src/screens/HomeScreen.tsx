import React from "react";
import { View, Text, StyleSheet } from "react-native";

export default function HomeScreen() {
    return (
        <View style={styles.container}>
            <Text style={styles.title}>Конфігуратор ігрового балансу</Text>

            <Text style={styles.text}>
                Застосунок підтримує редагування конфігурацій персонажів, зброї та рівнів.
            </Text>

            <Text style={styles.text}>
                Дані зберігаються локально, тому не губляться після перезапуску застосунку.
            </Text>

            <Text style={styles.text}>
                Для налаштування використовується DSL у форматі:
            </Text>

            <View style={styles.box}>
                <Text>name = Warrior</Text>
                <Text>health = 150</Text>
                <Text>speed = 6</Text>
                <Text>isBoss = false</Text>
            </View>

            <Text style={styles.subtitle}>Стратегія роботи</Text>
            <Text style={styles.text}>Offline-first: спочатку локальне сховище, потім синхронізація.</Text>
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
        marginBottom: 16,
    },
    subtitle: {
        fontSize: 18,
        fontWeight: "600",
        marginTop: 20,
        marginBottom: 8,
    },
    text: {
        fontSize: 16,
        lineHeight: 24,
        marginBottom: 8,
    },
    box: {
        backgroundColor: "#f3f4f6",
        padding: 12,
        borderRadius: 10,
        marginTop: 8,
    },
});