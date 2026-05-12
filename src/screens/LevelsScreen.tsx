import React from "react";
import { View, Text, FlatList, Pressable, StyleSheet } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useBalance } from "../context/BalanceContext";

export type LevelsStackParamList = {
    LevelsList: undefined;
    LevelEditor: { levelId: string };
};

type Props = NativeStackScreenProps<LevelsStackParamList, "LevelsList">;

export default function LevelsScreen({ navigation }: Props) {
    const { levels, addLevel, isLoading } = useBalance();

    const handleAddLevel = async () => {
        const newId = await addLevel();
        navigation.navigate("LevelEditor", { levelId: newId });
    };

    if (isLoading) {
        return (
            <View style={styles.centered}>
                <Text style={styles.loadingText}>Завантаження рівнів...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Рівні</Text>

            <Pressable style={styles.addButton} onPress={handleAddLevel}>
                <Text style={styles.addButtonText}>+ Додати рівень</Text>
            </Pressable>

            <FlatList
                data={levels}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.listContent}
                ListEmptyComponent={
                    <Text style={styles.emptyText}>Список рівнів порожній.</Text>
                }
                renderItem={({ item }) => (
                    <Pressable
                        style={styles.card}
                        onPress={() =>
                            navigation.navigate("LevelEditor", { levelId: item.id })
                        }
                    >
                        <Text style={styles.name}>{item.name}</Text>
                        <Text style={styles.text}>Складність: {item.difficulty}</Text>
                        <Text style={styles.text}>
                            Рекомендована сила: {item.recommendedPower}
                        </Text>
                        <Text style={styles.text}>Бос: {item.hasBoss ? "Так" : "Ні"}</Text>
                        <Text style={styles.syncText}>
                            Статус синхронізації: {item.syncStatus}
                        </Text>
                    </Pressable>
                )}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    centered: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#fff",
    },
    loadingText: {
        fontSize: 16,
        color: "#475569",
    },
    container: {
        flex: 1,
        padding: 16,
        backgroundColor: "#fff",
    },
    title: {
        fontSize: 24,
        fontWeight: "700",
        marginBottom: 12,
    },
    addButton: {
        backgroundColor: "#16a34a",
        borderRadius: 10,
        paddingVertical: 12,
        alignItems: "center",
        marginBottom: 16,
    },
    addButtonText: {
        color: "#fff",
        fontWeight: "700",
        fontSize: 16,
    },
    listContent: {
        paddingBottom: 20,
    },
    emptyText: {
        fontSize: 16,
        color: "#64748b",
        textAlign: "center",
        marginTop: 30,
    },
    card: {
        backgroundColor: "#dcfce7",
        borderRadius: 12,
        padding: 14,
        marginBottom: 12,
    },
    name: {
        fontSize: 18,
        fontWeight: "600",
        marginBottom: 4,
    },
    text: {
        fontSize: 15,
        marginBottom: 2,
    },
    syncText: {
        marginTop: 8,
        fontSize: 13,
        color: "#334155",
        fontStyle: "italic",
    },
});