import React from "react";
import { View, Text, FlatList, Pressable, StyleSheet } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useBalance } from "../context/BalanceContext";

export type WeaponsStackParamList = {
    WeaponsList: undefined;
    WeaponEditor: { weaponId: string };
};

type Props = NativeStackScreenProps<WeaponsStackParamList, "WeaponsList">;

export default function WeaponsScreen({ navigation }: Props) {
    const { weapons, addWeapon, isLoading } = useBalance();

    const handleAddWeapon = async () => {
        const newId = await addWeapon();
        navigation.navigate("WeaponEditor", { weaponId: newId });
    };

    if (isLoading) {
        return (
            <View style={styles.centered}>
                <Text style={styles.loadingText}>Завантаження зброї...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Зброя</Text>

            <Pressable style={styles.addButton} onPress={handleAddWeapon}>
                <Text style={styles.addButtonText}>+ Додати зброю</Text>
            </Pressable>

            <FlatList
                data={weapons}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.listContent}
                ListEmptyComponent={
                    <Text style={styles.emptyText}>Список зброї порожній.</Text>
                }
                renderItem={({ item }) => (
                    <Pressable
                        style={styles.card}
                        onPress={() =>
                            navigation.navigate("WeaponEditor", { weaponId: item.id })
                        }
                    >
                        <Text style={styles.name}>{item.title}</Text>
                        <Text style={styles.text}>Шкода: {item.damage}</Text>
                        <Text style={styles.text}>Дальність: {item.range}</Text>
                        <Text style={styles.text}>
                            Дальня зброя: {item.isRanged ? "Так" : "Ні"}
                        </Text>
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
        backgroundColor: "#7c3aed",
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
        backgroundColor: "#fae8ff",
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