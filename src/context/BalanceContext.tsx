import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { CharacterConfig } from "../models/CharacterConfig";
import { WeaponConfig } from "../models/WeaponConfig";
import { LevelConfig } from "../models/LevelConfig";
import { balanceRepository } from "../repository/balanceRepository";
import { MockSocketManager } from "../socket/MockSocketManager";
import {
    BalanceSocketEvent,
    ConnectionStatus,
    LiveEventLog,
} from "../socket/socketTypes";

type BalanceContextType = {
    characters: CharacterConfig[];
    weapons: WeaponConfig[];
    levels: LevelConfig[];
    isLoading: boolean;

    socketStatus: ConnectionStatus;
    liveEvents: LiveEventLog[];

    updateCharacter: (id: string, data: Partial<CharacterConfig>) => Promise<void>;
    updateWeapon: (id: string, data: Partial<WeaponConfig>) => Promise<void>;
    updateLevel: (id: string, data: Partial<LevelConfig>) => Promise<void>;

    addCharacter: () => Promise<string>;
    addWeapon: () => Promise<string>;
    addLevel: () => Promise<string>;

    deleteCharacter: (id: string) => Promise<void>;
    deleteWeapon: (id: string) => Promise<void>;
    deleteLevel: (id: string) => Promise<void>;

    reloadFromStorage: () => Promise<void>;
    simulateConnectionLoss: () => void;
};

const BalanceContext = createContext<BalanceContextType | undefined>(undefined);

function createId(prefix: string) {
    return `${prefix}_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
}

function createLiveEventLog(event: BalanceSocketEvent): LiveEventLog {
    const now = new Date().toISOString();

    if (event.type === "character_exp_updated") {
        return {
            id: createId("live_event"),
            title: "Оновлено досвід персонажа",
            description: `Персонаж ${event.payload.id} отримав новий досвід: ${event.payload.exp}`,
            createdAt: now,
        };
    }

    if (event.type === "character_updated") {
        const changes: string[] = [];

        if (event.payload.health !== undefined) {
            changes.push(`HP: ${event.payload.health}`);
        }

        if (event.payload.speed !== undefined) {
            changes.push(`Швидкість: ${event.payload.speed}`);
        }

        return {
            id: createId("live_event"),
            title: "Оновлено характеристики персонажа",
            description: `Персонаж ${event.payload.id}: ${changes.join(", ")}`,
            createdAt: now,
        };
    }

    return {
        id: createId("live_event"),
        title: "Системне повідомлення",
        description: event.payload.message,
        createdAt: event.payload.createdAt,
    };
}

export function BalanceProvider({ children }: { children: React.ReactNode }) {
    const [characters, setCharacters] = useState<CharacterConfig[]>([]);
    const [weapons, setWeapons] = useState<WeaponConfig[]>([]);
    const [levels, setLevels] = useState<LevelConfig[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const [socketStatus, setSocketStatus] =
        useState<ConnectionStatus>("disconnected");

    const [liveEvents, setLiveEvents] = useState<LiveEventLog[]>([]);

    const socketRef = useRef<MockSocketManager | null>(null);

    const reloadFromStorage = async () => {
        setIsLoading(true);

        try {
            const [loadedCharacters, loadedWeapons, loadedLevels] = await Promise.all([
                balanceRepository.getCharacters(),
                balanceRepository.getWeapons(),
                balanceRepository.getLevels(),
            ]);

            setCharacters(loadedCharacters);
            setWeapons(loadedWeapons);
            setLevels(loadedLevels);
        } catch (error) {
            console.error("Failed to load data from repository:", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        reloadFromStorage();

        const socket = new MockSocketManager();
        socketRef.current = socket;

        const unsubscribeStatus = socket.onStatusChange((status) => {
            setSocketStatus(status);
        });

        const unsubscribeMessage = socket.onMessage((event) => {
            setLiveEvents((prev) => [createLiveEventLog(event), ...prev].slice(0, 30));

            if (event.type === "character_exp_updated") {
                setCharacters((prev) =>
                    prev.map((character) =>
                        character.id === event.payload.id
                            ? {
                                ...character,
                                exp: event.payload.exp,
                                updatedAt: new Date(),
                                syncStatus: "synced",
                            }
                            : character
                    )
                );
            }

            if (event.type === "character_updated") {
                setCharacters((prev) =>
                    prev.map((character) =>
                        character.id === event.payload.id
                            ? {
                                ...character,
                                ...event.payload,
                                updatedAt: new Date(),
                                syncStatus: "synced",
                            }
                            : character
                    )
                );
            }
        });

        socket.connect();

        return () => {
            unsubscribeStatus();
            unsubscribeMessage();
            socket.disconnect();
            socketRef.current = null;
        };
    }, []);

    const simulateConnectionLoss = () => {
        socketRef.current?.simulateConnectionLoss();
    };

    const updateCharacter = async (id: string, data: Partial<CharacterConfig>) => {
        setCharacters((prev) =>
            prev.map((item) =>
                item.id === id
                    ? {
                        ...item,
                        ...data,
                        updatedAt: new Date(),
                        syncStatus: "pending",
                    }
                    : item
            )
        );

        const saved = await balanceRepository.updateCharacter(id, data);

        if (saved) {
            setCharacters((prev) => prev.map((item) => (item.id === id ? saved : item)));
        }
    };

    const updateWeapon = async (id: string, data: Partial<WeaponConfig>) => {
        setWeapons((prev) =>
            prev.map((item) =>
                item.id === id
                    ? {
                        ...item,
                        ...data,
                        updatedAt: new Date(),
                        syncStatus: "pending",
                    }
                    : item
            )
        );

        const saved = await balanceRepository.updateWeapon(id, data);

        if (saved) {
            setWeapons((prev) => prev.map((item) => (item.id === id ? saved : item)));
        }
    };

    const updateLevel = async (id: string, data: Partial<LevelConfig>) => {
        setLevels((prev) =>
            prev.map((item) =>
                item.id === id
                    ? {
                        ...item,
                        ...data,
                        updatedAt: new Date(),
                        syncStatus: "pending",
                    }
                    : item
            )
        );

        const saved = await balanceRepository.updateLevel(id, data);

        if (saved) {
            setLevels((prev) => prev.map((item) => (item.id === id ? saved : item)));
        }
    };

    const addCharacter = async () => {
        const id = createId("character");

        const newCharacter = new CharacterConfig(
            id,
            "New Character",
            100,
            5,
            0,
            false,
            new Date(),
            "pending"
        );

        setCharacters((prev) => [...prev, newCharacter]);
        await balanceRepository.addCharacter(newCharacter);

        return id;
    };

    const addWeapon = async () => {
        const id = createId("weapon");

        const newWeapon = new WeaponConfig(
            id,
            "New Weapon",
            25,
            1,
            false,
            new Date(),
            "pending"
        );

        setWeapons((prev) => [...prev, newWeapon]);
        await balanceRepository.addWeapon(newWeapon);

        return id;
    };

    const addLevel = async () => {
        const id = createId("level");

        const newLevel = new LevelConfig(
            id,
            "New Level",
            1,
            50,
            false,
            new Date(),
            "pending"
        );

        setLevels((prev) => [...prev, newLevel]);
        await balanceRepository.addLevel(newLevel);

        return id;
    };

    const deleteCharacter = async (id: string) => {
        setCharacters((prev) => prev.filter((item) => item.id !== id));
        await balanceRepository.deleteCharacter(id);
    };

    const deleteWeapon = async (id: string) => {
        setWeapons((prev) => prev.filter((item) => item.id !== id));
        await balanceRepository.deleteWeapon(id);
    };

    const deleteLevel = async (id: string) => {
        setLevels((prev) => prev.filter((item) => item.id !== id));
        await balanceRepository.deleteLevel(id);
    };

    return (
        <BalanceContext.Provider
            value={{
                characters,
                weapons,
                levels,
                isLoading,
                socketStatus,
                liveEvents,
                updateCharacter,
                updateWeapon,
                updateLevel,
                addCharacter,
                addWeapon,
                addLevel,
                deleteCharacter,
                deleteWeapon,
                deleteLevel,
                reloadFromStorage,
                simulateConnectionLoss,
            }}
        >
            {children}
        </BalanceContext.Provider>
    );
}

export function useBalance() {
    const context = useContext(BalanceContext);

    if (!context) {
        throw new Error("useBalance must be used inside BalanceProvider");
    }

    return context;
}