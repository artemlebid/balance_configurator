import React from "react";
import { View, Text, FlatList, Pressable, StyleSheet } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useBalance } from "../context/BalanceContext";

export type CharactersStackParamList = {
    CharactersList: undefined;
    CharacterEditor: { characterId: string };
};

type Props = NativeStackScreenProps<CharactersStackParamList, "CharactersList">;

export default function CharactersScreen({ navigation }: Props) {
    const { characters, addCharacter, isLoading } = useBalance();

    const handleAddCharacter = async () => {
        const newId = await addCharacter();
        navigation.navigate("CharacterEditor", { characterId: newId });
    };

    if (isLoading) {
        return (
            <View style={styles.centered}>
                <Text style={styles.loadingText}>Завантаження персонажів...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Персонажі</Text>

            <Pressable style={styles.addButton} onPress={handleAddCharacter}>
                <Text style={styles.addButtonText}>+ Додати персонажа</Text>
            </Pressable>

            <FlatList
                data={characters}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.listContent}
                ListEmptyComponent={
                    <Text style={styles.emptyText}>Список персонажів порожній.</Text>
                }
                renderItem={({ item }) => (
                    <Pressable
                        style={styles.card}
                        onPress={() =>
                            navigation.navigate("CharacterEditor", { characterId: item.id })
                        }
                    >
                        <Text style={styles.name}>{item.name}</Text>
                        <Text style={styles.text}>HP: {item.health}</Text>
                        <Text style={styles.text}>Швидкість: {item.speed}</Text>
                        <Text style={styles.text}>Досвід: {item.exp ?? 0}</Text>
                        <Text style={styles.text}>Бос: {item.isBoss ? "Так" : "Ні"}</Text>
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
        backgroundColor: "#2563eb",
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
        backgroundColor: "#e0f2fe",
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