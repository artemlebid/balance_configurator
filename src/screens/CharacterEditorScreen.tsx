import React, { useEffect, useMemo, useState } from "react";
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    Pressable,
    Alert,
    ScrollView,
    Modal,
    ActivityIndicator,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { CharactersStackParamList } from "./CharactersScreen";
import { useBalance } from "../context/BalanceContext";
import { useBiometricContext } from "../context/BiometricContext";
import { buildCharacterDSL, parseCharacterDSL } from "../dsl/parseCharacterDSL";

type Props = NativeStackScreenProps<CharactersStackParamList, "CharacterEditor">;

export default function CharacterEditorScreen({ route, navigation }: Props) {
    const { characterId } = route.params;
    const { characters, updateCharacter, deleteCharacter } = useBalance();
    const { isEnabled, authenticate } = useBiometricContext();

    const character = useMemo(
        () => characters.find((item) => item.id === characterId),
        [characters, characterId]
    );

    const [name, setName] = useState(character?.name ?? "");
    const [health, setHealth] = useState(character ? String(character.health) : "");
    const [speed, setSpeed] = useState(character ? String(character.speed) : "");
    const [exp, setExp] = useState(
        character?.exp !== undefined ? String(character.exp) : "0"
    );
    const [isBoss, setIsBoss] = useState(character?.isBoss ?? false);
    const [isBiometricChecking, setIsBiometricChecking] = useState(false);

    const [dslText, setDslText] = useState(
        buildCharacterDSL({
            name: character?.name ?? "",
            health: character?.health ?? 0,
            speed: character?.speed ?? 0,
            exp: character?.exp ?? 0,
            isBoss: character?.isBoss ?? false,
        })
    );

    useEffect(() => {
        const generated = buildCharacterDSL({
            name,
            health: Number(health) || 0,
            speed: Number(speed) || 0,
            exp: Number(exp) || 0,
            isBoss,
        });

        setDslText(generated);
    }, [name, health, speed, exp, isBoss]);

    if (!character) {
        return (
            <View style={styles.centered}>
                <Text>Персонажа не знайдено.</Text>
            </View>
        );
    }

    const applyDslToFields = () => {
        const parsed = parseCharacterDSL(dslText, {
            name,
            health: Number(health) || 0,
            speed: Number(speed) || 0,
            exp: Number(exp) || 0,
            isBoss,
        });

        setName(parsed.name);
        setHealth(String(parsed.health));
        setSpeed(String(parsed.speed));
        setExp(String(parsed.exp));
        setIsBoss(parsed.isBoss);

        Alert.alert("Готово", "DSL застосовано до полів.");
    };

    const saveConfiguration = async () => {
        await updateCharacter(character.id, {
            name,
            health: Number(health) || 0,
            speed: Number(speed) || 0,
            exp: Number(exp) || 0,
            isBoss,
        });

        Alert.alert("Готово", "Конфігурацію персонажа збережено.");
    };

    const handleDelete = async () => {
        if (isEnabled) {
            setIsBiometricChecking(true);

            const result = await authenticate(
                "Підтвердьте видалення персонажа через біометрію"
            );

            setIsBiometricChecking(false);

            if (!result.success) {
                Alert.alert("Відмовлено", result.message);
                return;
            }
        }

        await deleteCharacter(character.id);
        Alert.alert("Готово", "Персонажа видалено.");
        navigation.goBack();
    };

    return (
        <>
            <ScrollView contentContainerStyle={styles.container}>
                <Text style={styles.title}>Редактор персонажа</Text>

                <View style={styles.summaryCard}>
                    <Text style={styles.summaryTitle}>Поточний об'єкт</Text>
                    <Text>ID: {character.id}</Text>
                    <Text>Оновлено: {new Date(character.updatedAt).toLocaleString()}</Text>
                    <Text>Статус синхронізації: {character.syncStatus}</Text>
                </View>

                <Text style={styles.sectionTitle}>Параметри</Text>

                <View style={styles.fieldBlock}>
                    <Text style={styles.label}>Ім’я персонажа</Text>
                    <TextInput
                        style={styles.input}
                        value={name}
                        onChangeText={setName}
                        placeholder="Наприклад, Warrior"
                    />
                </View>

                <View style={styles.fieldBlock}>
                    <Text style={styles.label}>Здоров’я</Text>
                    <TextInput
                        style={styles.input}
                        value={health}
                        onChangeText={setHealth}
                        keyboardType="numeric"
                        placeholder="150"
                    />
                </View>

                <View style={styles.fieldBlock}>
                    <Text style={styles.label}>Швидкість</Text>
                    <TextInput
                        style={styles.input}
                        value={speed}
                        onChangeText={setSpeed}
                        keyboardType="numeric"
                        placeholder="6"
                    />
                </View>

                <View style={styles.fieldBlock}>
                    <Text style={styles.label}>Досвід</Text>
                    <TextInput
                        style={styles.input}
                        value={exp}
                        onChangeText={setExp}
                        keyboardType="numeric"
                        placeholder="120"
                    />
                </View>

                <View style={styles.fieldBlock}>
                    <Text style={styles.label}>Тип персонажа</Text>
                    <View style={styles.toggleRow}>
                        <Pressable
                            style={[styles.toggleButton, !isBoss && styles.toggleButtonActive]}
                            onPress={() => setIsBoss(false)}
                        >
                            <Text style={[styles.toggleText, !isBoss && styles.toggleTextActive]}>
                                Звичайний
                            </Text>
                        </Pressable>

                        <Pressable
                            style={[styles.toggleButton, isBoss && styles.toggleButtonActive]}
                            onPress={() => setIsBoss(true)}
                        >
                            <Text style={[styles.toggleText, isBoss && styles.toggleTextActive]}>
                                Бос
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
                    placeholder={`name = Warrior\nhealth = 150\nspeed = 6\nexp = 120\nisBoss = false`}
                />

                <View style={styles.buttonGroup}>
                    <Pressable style={styles.secondaryButton} onPress={applyDslToFields}>
                        <Text style={styles.secondaryButtonText}>
                            Застосувати DSL до полів
                        </Text>
                    </Pressable>

                    <Pressable style={styles.saveButton} onPress={saveConfiguration}>
                        <Text style={styles.saveButtonText}>Зберегти конфігурацію</Text>
                    </Pressable>

                    <Pressable style={styles.deleteButton} onPress={handleDelete}>
                        <Text style={styles.deleteButtonText}>Видалити персонажа</Text>
                    </Pressable>
                </View>
            </ScrollView>

            <Modal transparent visible={isBiometricChecking} animationType="fade">
                <View style={styles.modalOverlay}>
                    <View style={styles.modalCard}>
                        <ActivityIndicator size="large" />
                        <Text style={styles.modalTitle}>Біометрична перевірка</Text>
                        <Text style={styles.modalText}>
                            Підтверджуємо видалення персонажа...
                        </Text>
                    </View>
                </View>
            </Modal>
        </>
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
        backgroundColor: "#dbeafe",
        borderColor: "#2563eb",
    },
    toggleText: {
        fontWeight: "600",
        color: "#334155",
    },
    toggleTextActive: {
        color: "#1d4ed8",
    },
    dslInput: {
        minHeight: 170,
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
        backgroundColor: "#2563eb",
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
    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.45)",
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
    },
    modalCard: {
        backgroundColor: "#fff",
        borderRadius: 16,
        padding: 24,
        alignItems: "center",
        width: "100%",
        maxWidth: 320,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: "700",
        marginTop: 14,
        marginBottom: 8,
    },
    modalText: {
        fontSize: 15,
        textAlign: "center",
        color: "#475569",
    },
});