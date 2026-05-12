import {
    BalanceSocketEvent,
    ConnectionStatus,
} from "./socketTypes";

type MessageHandler = (event: BalanceSocketEvent) => void;
type StatusHandler = (status: ConnectionStatus) => void;

export class MockSocketManager {
    private messageHandlers: MessageHandler[] = [];
    private statusHandlers: StatusHandler[] = [];
    private interval: ReturnType<typeof setInterval> | null = null;
    private reconnectTimeout: ReturnType<typeof setTimeout> | null = null;
    private manuallyDisconnected = false;

    private status: ConnectionStatus = "disconnected";

    connect() {
        this.manuallyDisconnected = false;
        this.setStatus("connecting");

        setTimeout(() => {
            if (this.manuallyDisconnected) return;

            this.setStatus("connected");
            this.startMessages();
        }, 700);
    }

    disconnect() {
        this.manuallyDisconnected = true;

        if (this.interval) {
            clearInterval(this.interval);
            this.interval = null;
        }

        if (this.reconnectTimeout) {
            clearTimeout(this.reconnectTimeout);
            this.reconnectTimeout = null;
        }

        this.setStatus("disconnected");
    }

    send(message: unknown) {
        console.log("[MockSocket] send:", message);
    }

    onMessage(handler: MessageHandler) {
        this.messageHandlers.push(handler);

        return () => {
            this.messageHandlers = this.messageHandlers.filter((item) => item !== handler);
        };
    }

    onStatusChange(handler: StatusHandler) {
        this.statusHandlers.push(handler);
        handler(this.status);

        return () => {
            this.statusHandlers = this.statusHandlers.filter((item) => item !== handler);
        };
    }

    simulateConnectionLoss() {
        if (this.manuallyDisconnected) return;

        if (this.interval) {
            clearInterval(this.interval);
            this.interval = null;
        }

        this.setStatus("reconnecting");

        this.reconnectTimeout = setTimeout(() => {
            if (this.manuallyDisconnected) return;

            this.setStatus("connected");
            this.startMessages();
        }, 2000);
    }

    private startMessages() {
        if (this.interval) {
            clearInterval(this.interval);
        }

        this.interval = setInterval(() => {
            const event = this.generateRandomEvent();
            this.messageHandlers.forEach((handler) => handler(event));
        }, 4000);
    }

    private setStatus(status: ConnectionStatus) {
        this.status = status;
        this.statusHandlers.forEach((handler) => handler(status));
    }

    private generateRandomEvent(): BalanceSocketEvent {
        const random = Math.random();
        const characterIds = ["c1", "c2", "c3"];
        const randomCharacterId =
            characterIds[Math.floor(Math.random() * characterIds.length)];

        if (random < 0.55) {
            return {
                type: "character_exp_updated",
                payload: {
                    id: randomCharacterId,
                    exp: 100 + Math.floor(Math.random() * 900),
                },
            };
        }

        if (random < 0.8) {
            return {
                type: "character_updated",
                payload: {
                    id: randomCharacterId,
                    health: 100 + Math.floor(Math.random() * 300),
                },
            };
        }

        return {
            type: "system_message",
            payload: {
                message: "Сервер балансу надіслав оновлення конфігурації.",
                createdAt: new Date().toISOString(),
            },
        };
    }
}