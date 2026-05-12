import React from "react";
import { View, Text, FlatList, StyleSheet } from "react-native";
import { useBalance } from "../context/BalanceContext";

export default function LiveEventsScreen() {
    const { liveEvents } = useBalance();

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Live події</Text>

            <FlatList
                data={liveEvents}
                keyExtractor={(item) => item.id}
                ListEmptyComponent={
                    <Text style={styles.emptyText}>
                        Подій поки немає. Зачекайте кілька секунд.
                    </Text>
                }
                renderItem={({ item }) => (
                    <View style={styles.card}>
                        <Text style={styles.eventTitle}>{item.title}</Text>
                        <Text style={styles.description}>{item.description}</Text>
                        <Text style={styles.date}>
                            {new Date(item.createdAt).toLocaleString()}
                        </Text>
                    </View>
                )}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 16,
        backgroundColor: "#fff",
    },
    title: {
        fontSize: 24,
        fontWeight: "700",
        marginBottom: 16,
    },
    emptyText: {
        fontSize: 16,
        color: "#64748b",
        textAlign: "center",
        marginTop: 40,
    },
    card: {
        backgroundColor: "#f1f5f9",
        borderRadius: 12,
        padding: 14,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: "#e2e8f0",
    },
    eventTitle: {
        fontSize: 17,
        fontWeight: "700",
        marginBottom: 6,
    },
    description: {
        fontSize: 15,
        marginBottom: 8,
        color: "#334155",
    },
    date: {
        fontSize: 13,
        color: "#64748b",
    },
});