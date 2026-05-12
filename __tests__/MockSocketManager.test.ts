import { MockSocketManager } from "../src/socket/MockSocketManager";

describe("MockSocketManager", () => {
    beforeEach(() => {
        jest.useFakeTimers();
        jest.spyOn(console, "log").mockImplementation(() => {});
    });

    afterEach(() => {
        jest.clearAllTimers();
        jest.useRealTimers();
        jest.restoreAllMocks();
    });

    test("initial status is disconnected", () => {
        const socket = new MockSocketManager();
        const statusHandler = jest.fn();

        socket.onStatusChange(statusHandler);

        expect(statusHandler).toHaveBeenCalledWith("disconnected");
    });

    test("connect changes status to connecting", () => {
        const socket = new MockSocketManager();
        const statusHandler = jest.fn();

        socket.onStatusChange(statusHandler);
        socket.connect();

        expect(statusHandler).toHaveBeenCalledWith("connecting");

        socket.disconnect();
    });

    test("connect changes status to connected after delay", () => {
        const socket = new MockSocketManager();
        const statusHandler = jest.fn();

        socket.onStatusChange(statusHandler);
        socket.connect();

        jest.advanceTimersByTime(700);

        expect(statusHandler).toHaveBeenCalledWith("connected");

        socket.disconnect();
    });

    test("disconnect changes status to disconnected", () => {
        const socket = new MockSocketManager();
        const statusHandler = jest.fn();

        socket.onStatusChange(statusHandler);
        socket.connect();

        jest.advanceTimersByTime(700);
        socket.disconnect();

        expect(statusHandler).toHaveBeenCalledWith("disconnected");
    });

    test("send does not throw error", () => {
        const socket = new MockSocketManager();

        expect(() =>
            socket.send({
                type: "ping",
                sentAt: new Date().toISOString(),
            })
        ).not.toThrow();
    });

    test("does not emit messages before connect", () => {
        const socket = new MockSocketManager();
        const messageHandler = jest.fn();

        socket.onMessage(messageHandler);

        jest.advanceTimersByTime(5000);

        expect(messageHandler).not.toHaveBeenCalled();
    });

    test("emits one message after connection and interval", () => {
        const socket = new MockSocketManager();
        const messageHandler = jest.fn();

        socket.onMessage(messageHandler);
        socket.connect();

        jest.advanceTimersByTime(700);
        jest.advanceTimersByTime(4000);

        expect(messageHandler).toHaveBeenCalledTimes(1);

        socket.disconnect();
    });

    test("emits several messages over time", () => {
        const socket = new MockSocketManager();
        const messageHandler = jest.fn();

        socket.onMessage(messageHandler);
        socket.connect();

        jest.advanceTimersByTime(700);
        jest.advanceTimersByTime(12000);

        expect(messageHandler).toHaveBeenCalledTimes(3);

        socket.disconnect();
    });

    test("message has type and payload", () => {
        const socket = new MockSocketManager();
        const messageHandler = jest.fn();

        socket.onMessage(messageHandler);
        socket.connect();

        jest.advanceTimersByTime(700);
        jest.advanceTimersByTime(4000);

        const message = messageHandler.mock.calls[0][0];

        expect(message).toHaveProperty("type");
        expect(message).toHaveProperty("payload");

        socket.disconnect();
    });

    test("can emit character_exp_updated event", () => {
        const mathSpy = jest
            .spyOn(Math, "random")
            .mockReturnValueOnce(0.2)
            .mockReturnValueOnce(0.1)
            .mockReturnValueOnce(0.5);

        const socket = new MockSocketManager();
        const messageHandler = jest.fn();

        socket.onMessage(messageHandler);
        socket.connect();

        jest.advanceTimersByTime(700);
        jest.advanceTimersByTime(4000);

        const message = messageHandler.mock.calls[0][0];

        expect(message.type).toBe("character_exp_updated");
        expect(message.payload).toHaveProperty("id");
        expect(message.payload).toHaveProperty("exp");

        mathSpy.mockRestore();
        socket.disconnect();
    });

    test("can emit character_updated event", () => {
        const mathSpy = jest
            .spyOn(Math, "random")
            .mockReturnValueOnce(0.7)
            .mockReturnValueOnce(0.1)
            .mockReturnValueOnce(0.5);

        const socket = new MockSocketManager();
        const messageHandler = jest.fn();

        socket.onMessage(messageHandler);
        socket.connect();

        jest.advanceTimersByTime(700);
        jest.advanceTimersByTime(4000);

        const message = messageHandler.mock.calls[0][0];

        expect(message.type).toBe("character_updated");
        expect(message.payload).toHaveProperty("id");
        expect(message.payload).toHaveProperty("health");

        mathSpy.mockRestore();
        socket.disconnect();
    });

    test("can emit system_message event", () => {
        const mathSpy = jest.spyOn(Math, "random").mockReturnValueOnce(0.9);

        const socket = new MockSocketManager();
        const messageHandler = jest.fn();

        socket.onMessage(messageHandler);
        socket.connect();

        jest.advanceTimersByTime(700);
        jest.advanceTimersByTime(4000);

        const message = messageHandler.mock.calls[0][0];

        expect(message.type).toBe("system_message");
        expect(message.payload).toHaveProperty("message");
        expect(message.payload).toHaveProperty("createdAt");

        mathSpy.mockRestore();
        socket.disconnect();
    });

    test("simulateConnectionLoss changes status to reconnecting", () => {
        const socket = new MockSocketManager();
        const statusHandler = jest.fn();

        socket.onStatusChange(statusHandler);
        socket.connect();

        jest.advanceTimersByTime(700);
        socket.simulateConnectionLoss();

        expect(statusHandler).toHaveBeenCalledWith("reconnecting");

        socket.disconnect();
    });

    test("simulateConnectionLoss reconnects after delay", () => {
        const socket = new MockSocketManager();
        const statusHandler = jest.fn();

        socket.onStatusChange(statusHandler);
        socket.connect();

        jest.advanceTimersByTime(700);
        socket.simulateConnectionLoss();

        jest.advanceTimersByTime(2000);

        expect(statusHandler).toHaveBeenCalledWith("connected");

        socket.disconnect();
    });

    test("reconnect starts message stream again", () => {
        const socket = new MockSocketManager();
        const messageHandler = jest.fn();

        socket.onMessage(messageHandler);
        socket.connect();

        jest.advanceTimersByTime(700);
        jest.advanceTimersByTime(4000);

        socket.simulateConnectionLoss();
        jest.advanceTimersByTime(2000);
        jest.advanceTimersByTime(4000);

        expect(messageHandler).toHaveBeenCalledTimes(2);

        socket.disconnect();
    });

    test("disconnect stops future messages", () => {
        const socket = new MockSocketManager();
        const messageHandler = jest.fn();

        socket.onMessage(messageHandler);
        socket.connect();

        jest.advanceTimersByTime(700);
        socket.disconnect();
        jest.advanceTimersByTime(12000);

        expect(messageHandler).not.toHaveBeenCalled();
    });

    test("onMessage unsubscribe removes handler", () => {
        const socket = new MockSocketManager();
        const messageHandler = jest.fn();

        const unsubscribe = socket.onMessage(messageHandler);

        socket.connect();
        jest.advanceTimersByTime(700);

        unsubscribe();

        jest.advanceTimersByTime(4000);

        expect(messageHandler).not.toHaveBeenCalled();

        socket.disconnect();
    });

    test("onStatusChange unsubscribe removes handler", () => {
        const socket = new MockSocketManager();
        const statusHandler = jest.fn();

        const unsubscribe = socket.onStatusChange(statusHandler);

        unsubscribe();

        socket.connect();
        jest.advanceTimersByTime(700);

        expect(statusHandler).toHaveBeenCalledTimes(1);

        socket.disconnect();
    });
});