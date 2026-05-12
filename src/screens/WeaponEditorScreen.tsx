import React, { useEffect, useMemo, useState } from "react";
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    Pressable,
    Alert,
    ScrollView,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { WeaponsStackParamList } from "./WeaponsScreen";
import { useBalance } from "../context/BalanceContext";
import { buildWeaponDSL, parseWeaponDSL } from "../dsl/parseWeaponDSL";

type Props = NativeStackScreenProps<WeaponsStackParamList, "WeaponEditor">;

export default function WeaponEditorScreen({ route, navigation }: Props) {
    const { weaponId } = route.params;
    const { weapons, updateWeapon, deleteWeapon } = useBalance();

    const weapon = useMemo(
        () => weapons.find((item) => item.id === weaponId),
        [weapons, weaponId]
    );

    const [title, setTitle] = useState(weapon?.title ?? "");
    const [damage, setDamage] = useState(weapon ? String(weapon.damage) : "");
    const [range, setRange] = useState(weapon ? String(weapon.range) : "");
    const [isRanged, setIsRanged] = useState(weapon?.isRanged ?? false);

    const [dslText, setDslText] = useState(
        buildWeaponDSL({
            title: weapon?.title ?? "",
            damage: weapon?.damage ?? 0,
            range: weapon?.range ?? 0,
            isRanged: weapon?.isRanged ?? false,
        })
    );

    useEffect(() => {
        const generated = buildWeaponDSL({
            title,
            damage: Number(damage) || 0,
            range: Number(range) || 0,
            isRanged,
        });

        setDslText(generated);
    }, [title, damage, range, isRanged]);

    if (!weapon) {
        return (
            <View style={styles.centered}>
                <Text>Зброю не знайдено.</Text>
            </View>
        );
    }

    const applyDslToFields = () => {
        const parsed = parseWeaponDSL(dslText, {
            title,
            damage: Number(damage) || 0,
            range: Number(range) || 0,
            isRanged,
        });

        setTitle(parsed.title);
        setDamage(String(parsed.damage));
        setRange(String(parsed.range));
        setIsRanged(parsed.isRanged);

        Alert.alert("Готово", "DSL застосовано до полів.");
    };

    const saveConfiguration = async () => {
        await updateWeapon(weapon.id, {
            title,
            damage: Number(damage) || 0,
            range: Number(range) || 0,
            isRanged,
        });

        Alert.alert("Готово", "Конфігурацію зброї збережено.");
    };

    const handleDelete = async () => {
        await deleteWeapon(weapon.id);
        Alert.alert("Готово", "Зброю видалено.");
        navigation.goBack();
    };

    return (
        <ScrollView contentContainerStyle={styles.container}>
            <Text style={styles.title}>Редактор зброї</Text>

            <View style={styles.summaryCard}>
                <Text style={styles.summaryTitle}>Поточний об'єкт</Text>
                <Text>ID: {weapon.id}</Text>
                <Text>Оновлено: {new Date(weapon.updatedAt).toLocaleString()}</Text>
                <Text>Статус синхронізації: {weapon.syncStatus}</Text>
            </View>

            <Text style={styles.sectionTitle}>Параметри</Text>

            <View style={styles.fieldBlock}>
                <Text style={styles.label}>Назва зброї</Text>
                <TextInput
                    style={styles.input}
                    value={title}
                    onChangeText={setTitle}
                    placeholder="Наприклад, Iron Sword"
                />
            </View>

            <View style={styles.fieldBlock}>
                <Text style={styles.label}>Шкода</Text>
                <TextInput
                    style={styles.input}
                    value={damage}
                    onChangeText={setDamage}
                    keyboardType="numeric"
                    placeholder="35"
                />
            </View>

            <View style={styles.fieldBlock}>
                <Text style={styles.label}>Дальність</Text>
                <TextInput
                    style={styles.input}
                    value={range}
                    onChangeText={setRange}
                    keyboardType="numeric"
                    placeholder="1"
                />
            </View>

            <View style={styles.fieldBlock}>
                <Text style={styles.label}>Тип зброї</Text>
                <View style={styles.toggleRow}>
                    <Pressable
                        style={[styles.toggleButton, !isRanged && styles.toggleButtonActive]}
                        onPress={() => setIsRanged(false)}
                    >
                        <Text style={[styles.toggleText, !isRanged && styles.toggleTextActive]}>
                            Ближня
                        </Text>
                    </Pressable>

                    <Pressable
                        style={[styles.toggleButton, isRanged && styles.toggleButtonActive]}
                        onPress={() => setIsRanged(true)}
                    >
                        <Text style={[styles.toggleText, isRanged && styles.toggleTextActive]}>
                            Дальня
                        </Text>
                    </Pressable>
                </View>
            </View>

            <Text style={styles.sectionTitle}>DSL редактор</Text>
            <TextInput
                style={styles.dslInput}
                multiline
                value={dslText}
                onChangeText={setDslText}
                textAlignVertical="top"
                placeholder={`title = Iron Sword\ndamage = 35\nrange = 1\nisRanged = false`}
            />

            <View style={styles.buttonGroup}>
                <Pressable style={styles.secondaryButton} onPress={applyDslToFields}>
                    <Text style={styles.secondaryButtonText}>Застосувати DSL до полів</Text>
                </Pressable>

                <Pressable style={styles.saveButton} onPress={saveConfiguration}>
                    <Text style={styles.saveButtonText}>Зберегти конфігурацію</Text>
                </Pressable>

                <Pressable style={styles.deleteButton} onPress={handleDelete}>
                    <Text style={styles.deleteButtonText}>Видалити зброю</Text>
                </Pressable>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    centered: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#fff",
    },
    container: {
        flexGrow: 1,
        padding: 20,
        backgroundColor: "#fff",
    },
    title: {
        fontSize: 25,
        fontWeight: "700",
        marginBottom: 16,
    },
    summaryCard: {
        backgroundColor: "#f8fafc",
        borderRadius: 12,
        padding: 14,
        marginBottom: 20,
        gap: 6,
        borderWidth: 1,
        borderColor: "#e2e8f0",
    },
    summaryTitle: {
        fontSize: 16,
        fontWeight: "700",
        marginBottom: 4,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: "700",
        marginBottom: 10,
        marginTop: 4,
    },
    fieldBlock: {
        marginBottom: 14,
    },
    label: {
        fontSize: 15,
        fontWeight: "600",
        marginBottom: 6,
    },
    input: {
        borderWidth: 1,
        borderColor: "#cbd5e1",
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 15,
        backgroundColor: "#fff",
    },
    toggleRow: {
        flexDirection: "row",
        gap: 10,
    },
    toggleButton: {
        flex: 1,
        borderWidth: 1,
        borderColor: "#cbd5e1",
        borderRadius: 10,
        paddingVertical: 12,
        alignItems: "center",
        backgroundColor: "#fff",
    },
    toggleButtonActive: {
        backgroundColor: "#f3e8ff",
        borderColor: "#7c3aed",
    },
    toggleText: {
        fontWeight: "600",
        color: "#334155",
    },
    toggleTextActive: {
        color: "#6d28d9",
    },
    dslInput: {
        minHeight: 150,
        backgroundColor: "#f1f5f9",
        borderRadius: 12,
        padding: 14,
        marginBottom: 20,
        fontFamily: "monospace",
        fontSize: 15,
        lineHeight: 24,
        borderWidth: 1,
        borderColor: "#cbd5e1",
    },
    buttonGroup: {
        gap: 12,
    },
    secondaryButton: {
        backgroundColor: "#e2e8f0",
        borderRadius: 12,
        paddingVertical: 14,
        alignItems: "center",
    },
    secondaryButtonText: {
        color: "#1e293b",
        fontWeight: "700",
        fontSize: 16,
    },
    saveButton: {
        backgroundColor: "#7c3aed",
        borderRadius: 12,
        paddingVertical: 14,
        alignItems: "center",
    },
    saveButtonText: {
        color: "#fff",
        fontWeight: "700",
        fontSize: 16,
    },
    deleteButton: {
        backgroundColor: "#dc2626",
        borderRadius: 12,
        paddingVertical: 14,
        alignItems: "center",
    },
    deleteButtonText: {
        color: "#fff",
        fontWeight: "700",
        fontSize: 16,
    },
});