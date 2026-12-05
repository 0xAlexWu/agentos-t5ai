export const INJPASS_MINIAPP_CHANNEL = 'injpass-miniapp-v1';
function isBrowser() {
    return typeof window !== 'undefined';
}
function persistHostContext() {
    if (!isBrowser() || window.parent === window) return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('injpass_miniapp') === '1') {
        window.sessionStorage.setItem('injpass.miniapp.active', '1');
    }
    const configuredOrigin = params.get('injpass_host_origin');
    if (!configuredOrigin) return;
    try {
        window.sessionStorage.setItem('injpass.miniapp.parentOrigin', new URL(configuredOrigin).origin);
    } catch  {}
}
function inferHostOrigin(explicit) {
    if (!isBrowser()) throw new Error('INJ Pass mini app connector requires a browser.');
    persistHostContext();
    const candidate = explicit || window.sessionStorage.getItem('injpass.miniapp.parentOrigin') || (document.referrer ? new URL(document.referrer).origin : '');
    if (!candidate) throw new Error('Unable to determine the INJ Pass host origin.');
    return new URL(candidate).origin;
}
export class InjPassMiniAppConnector {
    hostOrigin;
    channel;
    timeoutMs;
    homePath;
    pending = new Map();
    eventListeners = new Map();
    sessionListeners = new Set();
    provider;
    session = null;
    requestCounter = 0;
    navigationDepth = 0;
    navigationForwardDepth = 0;
    originalPushState = null;
    originalReplaceState = null;
    titleObserver = null;
    static isEmbedded() {
        if (!isBrowser() || window.parent === window) return false;
        persistHostContext();
        return new URLSearchParams(window.location.search).get('injpass_miniapp') === '1' || window.sessionStorage.getItem('injpass.miniapp.active') === '1';
    }
    constructor(config = {}){
        if (!InjPassMiniAppConnector.isEmbedded()) {
            throw new Error('This app is not running inside an INJ Pass mini app frame.');
        }
        this.hostOrigin = inferHostOrigin(config.hostOrigin);
        this.channel = config.channel || INJPASS_MINIAPP_CHANNEL;
        this.timeoutMs = config.timeoutMs || 120_000;
        this.homePath = window.location.pathname || '/';
        this.provider = {
            isInjPass: true,
            isMetaMask: false,
            request: ({ method, params = [] })=>this.request(method, params),
            on: (event, handler)=>{
                const listeners = this.eventListeners.get(event) || new Set();
                listeners.add(handler);
                this.eventListeners.set(event, listeners);
            },
            removeListener: (event, handler)=>this.eventListeners.get(event)?.delete(handler)
        };
        this.navigationDepth = window.location.pathname === '/' ? 0 : 1;
        window.addEventListener('message', this.handleMessage);
        this.installNavigationBridge();
        this.post({
            type: 'ready'
        });
        queueMicrotask(this.sendNavigation);
    }
    getEthereumProvider() {
        return this.provider;
    }
    getSession() {
        return this.session;
    }
    async connect(options = {}) {
        const session = await this.waitForSession();
        if (!session.authenticated || !session.address) {
            if (options.requestLogin) await this.requestLogin();
            return null;
        }
        return {
            address: session.address,
            walletName: session.walletName,
            chainId: session.chainId,
            provider: this.provider
        };
    }
    async requestLogin() {
        await this.request('injpass_requestLogin', []);
    }
    async requestLogout() {
        await this.request('injpass_requestLogout', []);
    }
    onSession(listener) {
        this.sessionListeners.add(listener);
        if (this.session) queueMicrotask(()=>listener(this.session));
        return ()=>this.sessionListeners.delete(listener);
    }
    waitForSession(timeoutMs = 10_000) {
        if (this.session) return Promise.resolve(this.session);
        this.post({
            type: 'ready'
        });
        return new Promise((resolve, reject)=>{
            const timeout = setTimeout(()=>{
                unsubscribe();
                reject(new Error('INJ Pass host session was not received.'));
            }, timeoutMs);
            const unsubscribe = this.onSession((session)=>{
                clearTimeout(timeout);
                unsubscribe();
                resolve(session);
            });
        });
    }
    openHostChat() {
        this.post({
            type: 'open-host-chat'
        });
    }
    destroy() {
        window.removeEventListener('message', this.handleMessage);
        window.removeEventListener('popstate', this.sendNavigation);
        window.removeEventListener('hashchange', this.sendNavigation);
        if (this.originalPushState) window.history.pushState = this.originalPushState;
        if (this.originalReplaceState) window.history.replaceState = this.originalReplaceState;
        this.titleObserver?.disconnect();
        this.titleObserver = null;
        this.pending.forEach((pending)=>{
            clearTimeout(pending.timer);
            pending.reject(new Error('INJ Pass mini app connector was destroyed.'));
        });
        this.pending.clear();
        this.eventListeners.clear();
        this.sessionListeners.clear();
    }
    request(method, params) {
        const id = `miniapp-${Date.now()}-${++this.requestCounter}`;
        return new Promise((resolve, reject)=>{
            const timer = setTimeout(()=>{
                this.pending.delete(id);
                const error = new Error(`INJ Pass timed out while handling ${method}.`);
                error.code = -32000;
                reject(error);
            }, this.timeoutMs);
            this.pending.set(id, {
                resolve,
                reject,
                timer
            });
            this.post({
                type: 'rpc-request',
                id,
                method,
                params
            });
        });
    }
    post(payload) {
        window.parent.postMessage({
            channel: this.channel,
            ...payload
        }, this.hostOrigin);
    }
    readNavigationPath() {
        const url = new URL(window.location.href);
        url.searchParams.delete('injpass_miniapp');
        url.searchParams.delete('injpass_host_origin');
        return `${url.pathname}${url.search}${url.hash}` || '/';
    }
    sendNavigation = ()=>{
        this.post({
            type: 'navigation',
            path: this.readNavigationPath(),
            title: document.title,
            canGoBack: this.navigationDepth > 0 || window.location.pathname !== '/',
            canGoForward: this.navigationForwardDepth > 0
        });
    };
    scheduleNavigation = ()=>{
        window.setTimeout(this.sendNavigation, 0);
    };
    installNavigationBridge() {
        this.originalPushState = window.history.pushState;
        this.originalReplaceState = window.history.replaceState;
        window.history.pushState = (data, unused, url)=>{
            this.originalPushState?.call(window.history, data, unused, url);
            this.navigationDepth += 1;
            this.navigationForwardDepth = 0;
            this.scheduleNavigation();
        };
        window.history.replaceState = (data, unused, url)=>{
            this.originalReplaceState?.call(window.history, data, unused, url);
            this.scheduleNavigation();
        };
        window.addEventListener('popstate', this.sendNavigation);
        window.addEventListener('hashchange', this.sendNavigation);
        this.titleObserver = new MutationObserver(this.scheduleNavigation);
        this.titleObserver.observe(document.head, {
            childList: true,
            subtree: true,
            characterData: true
        });
    }
    handleNavigationCommand(action) {
        if (action === 'back') {
            if (this.navigationDepth <= 0 && window.location.pathname === '/') return;
            this.navigationDepth = Math.max(0, this.navigationDepth - 1);
            this.navigationForwardDepth += 1;
            window.history.back();
            return;
        }
        if (action === 'forward') {
            if (this.navigationForwardDepth <= 0) return;
            this.navigationDepth += 1;
            this.navigationForwardDepth -= 1;
            window.history.forward();
            return;
        }
        if (action === 'home') {
            this.navigationDepth = 0;
            this.navigationForwardDepth = 0;
            window.location.assign(this.homePath);
            return;
        }
        if (action === 'reload') window.location.reload();
    }
    emit(event, ...args) {
        this.eventListeners.get(event)?.forEach((listener)=>listener(...args));
    }
    handleMessage = (event)=>{
        if (event.source !== window.parent || event.origin !== this.hostOrigin) return;
        const message = event.data;
        if (!message || message.channel !== this.channel) return;
        if (message.type === 'navigation-command') {
            this.handleNavigationCommand(message.action);
            return;
        }
        if (message.type === 'session') {
            const previous = this.session;
            const next = message.session;
            this.session = next;
            this.sessionListeners.forEach((listener)=>listener(next));
            if (previous?.address !== next.address) this.emit('accountsChanged', next.address ? [
                next.address
            ] : []);
            if (previous?.chainId !== next.chainId) this.emit('chainChanged', `0x${next.chainId.toString(16)}`);
            return;
        }
        if (message.type !== 'rpc-response' || typeof message.id !== 'string') return;
        const pending = this.pending.get(message.id);
        if (!pending) return;
        clearTimeout(pending.timer);
        this.pending.delete(message.id);
        if (message.error && typeof message.error === 'object') {
            const payload = message.error;
            const error = new Error(payload.message || 'INJ Pass request failed.');
            error.code = payload.code;
            error.data = payload.data;
            pending.reject(error);
            return;
        }
        pending.resolve(message.result);
    };
}
