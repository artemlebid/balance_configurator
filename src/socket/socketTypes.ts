export type BalanceSocketEvent =
    | {
    type: "character_exp_updated";
    payload: {
        id: string;
        exp: number;
    };
}
    | {
    type: "character_updated";
    payload: {
        id: string;
        health?: number;
        speed?: number;
    };
}
    | {
    type: "system_message";
    payload: {
        message: string;
        createdAt: string;
    };
};

export type ConnectionStatus =
    | "disconnected"
    | "connecting"
    | "connected"
    | "reconnecting";

export type LiveEventLog = {
    id: string;
    title: string;
    description: string;
    createdAt: string;
};