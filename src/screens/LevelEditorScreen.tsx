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
import { LevelsStackParamList } from "./LevelsScreen";
import { useBalance } from "../context/BalanceContext";
import { buildLevelDSL, parseLevelDSL } from "../dsl/parseLevelDSL";

type Props = NativeStackScreenProps<LevelsStackParamList, "LevelEditor">;

export default function LevelEditorScreen({ route, navigation }: Props) {
    const { levelId } = route.params;
    const { levels, updateLevel, deleteLevel } = useBalance();

    const level = useMemo(
        () => levels.find((item) => item.id === levelId),
        [levels, levelId]
    );

    const [name, setName] = useState(level?.name ?? "");
    const [difficulty, setDifficulty] = useState(
        level ? String(level.difficulty) : ""
    );
    const [recommendedPower, setRecommendedPower] = useState(
        level ? String(level.recommendedPower) : ""
    );
    const [hasBoss, setHasBoss] = useState(level?.hasBoss ?? false);

    const [dslText, setDslText] = useState(
        buildLevelDSL({
            name: level?.name ?? "",
            difficulty: level?.difficulty ?? 0,
            recommendedPower: level?.recommendedPower ?? 0,
            hasBoss: level?.hasBoss ?? false,
        })
    );

    useEffect(() => {
        const generated = buildLevelDSL({
            name,
            difficulty: Number(difficulty) || 0,
            recommendedPower: Number(recommendedPower) || 0,
            hasBoss,
        });

        setDslText(generated);
    }, [name, difficulty, recommendedPower, hasBoss]);

    if (!level) {
        return (
            <View style={styles.centered}>
                <Text>Рівень не знайдено.</Text>
            </View>
        );
    }

    const applyDslToFields = () => {
        const parsed = parseLevelDSL(dslText, {
            name,
            difficulty: Number(difficulty) || 0,
            recommendedPower: Number(recommendedPower) || 0,
            hasBoss,
        });

        setName(parsed.name);
        setDifficulty(String(parsed.difficulty));
        setRecommendedPower(String(parsed.recommendedPower));
        setHasBoss(parsed.hasBoss);

        Alert.alert("Готово", "DSL застосовано до полів.");
    };

    const saveConfiguration = async () => {
        await updateLevel(level.id, {
            name,
            difficulty: Number(difficulty) || 0,
            recommendedPower: Number(recommendedPower) || 0,
            hasBoss,
        });

        Alert.alert("Готово", "Конфігурацію рівня збережено.");
    };

    const handleDelete = async () => {
        await deleteLevel(level.id);
        Alert.alert("Готово", "Рівень видалено.");
        navigation.goBack();
    };

    return (
        <ScrollView contentContainerStyle={styles.container}>
            <Text style={styles.title}>Редактор рівня</Text>

            <View style={styles.summaryCard}>
                <Text style={styles.summaryTitle}>Поточний об'єкт</Text>
                <Text>ID: {level.id}</Text>
                <Text>Оновлено: {new Date(level.updatedAt).toLocaleString()}</Text>
                <Text>Статус синхронізації: {level.syncStatus}</Text>
            </View>

            <Text style={styles.sectionTitle}>Параметри</Text>

            <View style={styles.fieldBlock}>
                <Text style={styles.label}>Назва рівня</Text>
                <TextInput
                    style={styles.input}
                    value={name}
                    onChangeText={setName}
                    placeholder="Наприклад, Dark Castle"
                />
            </View>

            <View style={styles.fieldBlock}>
                <Text style={styles.label}>Складність</Text>
                <TextInput
                    style={styles.input}
                    value={difficulty}
                    onChangeText={setDifficulty}
                    keyboardType="numeric"
                    placeholder="5"
                />
            </View>

            <View style={styles.fieldBlock}>
                <Text style={styles.label}>Рекомендована сила</Text>
                <TextInput
                    style={styles.input}
                    value={recommendedPower}
                    onChangeText={setRecommendedPower}
                    keyboardType="numeric"
                    placeholder="200"
                />
            </View>

            <View style={styles.fieldBlock}>
                <Text style={styles.label}>Бос на рівні</Text>
                <View style={styles.toggleRow}>
                    <Pressable
                        style={[styles.toggleButton, !hasBoss && styles.toggleButtonActive]}
                        onPress={() => setHasBoss(false)}
                    >
                        <Text style={[styles.toggleText, !hasBoss && styles.toggleTextActive]}>
                            Немає
                        </Text>
                    </Pressable>

                    <Pressable
                        style={[styles.toggleButton, hasBoss && styles.toggleButtonActive]}
                        onPress={() => setHasBoss(true)}
                    >
                        <Text style={[styles.toggleText, hasBoss && styles.toggleTextActive]}>
                            Є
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
                placeholder={`name = Dark Castle\ndifficulty = 5\nrecommendedPower = 200\nhasBoss = true`}
            />

            <View style={styles.buttonGroup}>
                <Pressable style={styles.secondaryButton} onPress={applyDslToFields}>
                    <Text style={styles.secondaryButtonText}>Застосувати DSL до полів</Text>
                </Pressable>

                <Pressable style={styles.saveButton} onPress={saveConfiguration}>
                    <Text style={styles.saveButtonText}>Зберегти конфігурацію</Text>
                </Pressable>

                <Pressable style={styles.deleteButton} onPress={handleDelete}>
                    <Text style={styles.deleteButtonText}>Видалити рівень</Text>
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
        backgroundColor: "#dcfce7",
        borderColor: "#16a34a",
    },
    toggleText: {
        fontWeight: "600",
        color: "#334155",
    },
    toggleTextActive: {
        color: "#15803d",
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
        backgroundColor: "#16a34a",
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