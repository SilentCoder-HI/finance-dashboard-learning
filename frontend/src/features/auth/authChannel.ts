const channel = new BroadcastChannel('auth');
export const broadcast = (type: 'LOGIN' | 'LOGOUT' | 'SESSION_EXPIRED') =>
    channel.postMessage({ type });
export const onAuthEvent = (fn: (type: string) => void) => {
    channel.onmessage = (e) => fn(e.data.type);
    return () => {
        channel.onmessage = null;
    };
};