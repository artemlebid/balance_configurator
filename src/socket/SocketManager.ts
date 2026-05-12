import { BalanceSocketEvent, ConnectionStatus } from "./socketTypes";

type MessageHandler = (event: BalanceSocketEvent) => void;

export class SocketManager {
    private ws: WebSocket | null = null;
    private handlers: MessageHandler[] = [];
    private url: string = "";
    private reconnectTimeout: any = null;

    public status: ConnectionStatus = "disconnected";

    connect(url: string) {
        this.url = url;
        this.status = "connecting";

        this.ws = new WebSocket(url);

        this.ws.onopen = () => {
            this.status = "connected";
        };

        this.ws.onmessage = (event) => {
            try {
                const parsed: BalanceSocketEvent = JSON.parse(event.data);
                this.handlers.forEach((h) => h(parsed));
            } catch (e) {
                console.error("Invalid WS message", e);
            }
        };

        this.ws.onclose = () => {
            this.status = "reconnecting";

            this.reconnectTimeout = setTimeout(() => {
                this.connect(this.url);
            }, 3000);
        };

        this.ws.onerror = () => {
            this.ws?.close();
        };
    }

    disconnect() {
        this.status = "disconnected";
        if (this.reconnectTimeout) {
            clearTimeout(this.reconnectTimeout);
        }
        this.ws?.close();
    }

    send(message: any) {
        if (this.status === "connected") {
            this.ws?.send(JSON.stringify(message));
        }
    }

    onMessage(handler: MessageHandler) {
        this.handlers.push(handler);
    }
}