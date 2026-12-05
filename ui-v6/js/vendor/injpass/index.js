export class InjPassConnectorError extends Error {
    code;
    constructor(code, message){
        super(message), this.code = code;
        this.name = 'InjPassConnectorError';
    }
}
const CONNECTOR_ERROR_CODES = new Set([
    'USER_CANCELLED',
    'POPUP_BLOCKED',
    'CONNECTION_TIMEOUT',
    'WALLET_NOT_FOUND',
    'WALLET_MIGRATION_REQUIRED',
    'WALLET_UNLOCK_FAILED',
    'PROTOCOL_ERROR'
]);
function connectorError(code, message) {
    const normalizedCode = typeof code === 'string' && CONNECTOR_ERROR_CODES.has(code) ? code : 'PROTOCOL_ERROR';
    return new InjPassConnectorError(normalizedCode, typeof message === 'string' && message ? message : 'Connection failed');
}
export class InjPassConnector {
    iframe = null;
    config;
    embedOrigin;
    connected = false;
    pendingRequests = new Map();
    messageHandler = null;
    disconnectListeners = new Set();
    rpcUrl;
    chainId;
    connectedWallet = null;
    connectAttempt = null;
    constructor(config){
        if (!config.embedUrl) {
            throw new Error('embedUrl is required. Please provide the INJ Pass embed URL.\n' + 'Example: { embedUrl: "http://localhost:3001/embed" }');
        }
        const parsedEmbedUrl = new URL(config.embedUrl);
        this.config = {
            embedUrl: config.embedUrl,
            position: config.position || {
                bottom: '20px',
                right: '20px'
            },
            size: config.size || {
                width: '400px',
                height: '300px'
            },
            mode: config.mode || 'floating',
            autoHide: config.autoHide !== undefined ? config.autoHide : true,
            containerId: config.containerId
        };
        this.embedOrigin = parsedEmbedUrl.origin;
        this.rpcUrl = config.rpcUrl;
        this.chainId = config.chainId;
        const cleanupHandler = ()=>{
            if (this.iframe || this.connected) {
                this.disconnect();
            }
        };
        window.addEventListener('pagehide', cleanupHandler);
        window.addEventListener('beforeunload', cleanupHandler);
    }
    connect() {
        if (this.connectedWallet) return Promise.resolve(this.connectedWallet);
        if (this.connectAttempt) return this.connectAttempt;
        const attempt = new Promise((resolve, reject)=>{
            let embedLoaded = false;
            const loadTimeout = setTimeout(()=>{
                if (!embedLoaded) {
                    clearTimeout(timeout);
                    reject(new Error(`INJ Pass widget did not load (network or blocked?): ${this.config.embedUrl}`));
                    this.disconnect();
                }
            }, 15000);
            const timeout = setTimeout(()=>{
                reject(new Error(embedLoaded ? 'Connection timeout: no response from the INJ Pass approval popup. Please retry and choose a wallet.' : `Connection timeout: the INJ Pass widget never loaded (${this.config.embedUrl}).`));
                this.disconnect();
            }, 60000);
            this.messageHandler = (event)=>{
                if (event.origin !== this.embedOrigin) {
                    return;
                }
                if (event.source !== this.iframe?.contentWindow) return;
                const { type, address, walletName, walletType, code, error } = event.data;
                if (type === 'INJPASS_CONNECTED') {
                    clearTimeout(loadTimeout);
                    clearTimeout(timeout);
                    this.connected = true;
                    const signer = new InjPassSigner(this.iframe, this.embedOrigin);
                    const wallet = {
                        address,
                        walletName,
                        walletType,
                        signer
                    };
                    this.connectedWallet = wallet;
                    resolve(wallet);
                }
                if (type === 'INJPASS_RESIZE' && this.iframe) {
                    if (!embedLoaded) {
                        embedLoaded = true;
                        clearTimeout(loadTimeout);
                    }
                    const { width, height } = event.data;
                    this.iframe.style.width = `${width}px`;
                    this.iframe.style.height = `${height}px`;
                    this.iframe.style.borderRadius = width <= 80 && height <= 80 ? '50%' : '16px';
                    this.iframe.style.opacity = '1';
                    this.iframe.style.pointerEvents = 'auto';
                }
                if (type === 'INJPASS_ERROR') {
                    clearTimeout(loadTimeout);
                    clearTimeout(timeout);
                    reject(connectorError(code, error));
                    this.disconnect();
                }
                if (type === 'INJPASS_SIGN_RESPONSE') {
                    const pending = this.pendingRequests.get(event.data.requestId);
                    if (pending) {
                        if (event.data.error) {
                            pending.reject(new Error(event.data.error));
                        } else {
                            pending.resolve(event.data.signature);
                        }
                        this.pendingRequests.delete(event.data.requestId);
                    }
                }
                if (type === 'INJPASS_DISCONNECTED') {
                    this.disconnect();
                }
            };
            window.addEventListener('message', this.messageHandler);
            this.createIframe(()=>{
                if (!embedLoaded) {
                    clearTimeout(loadTimeout);
                    clearTimeout(timeout);
                    reject(new Error(`Failed to load INJ Pass widget: ${this.config.embedUrl}`));
                    this.disconnect();
                }
            });
        });
        this.connectAttempt = attempt;
        void attempt.then(()=>{
            if (this.connectAttempt === attempt) this.connectAttempt = null;
        }, ()=>{
            if (this.connectAttempt === attempt) this.connectAttempt = null;
        });
        return attempt;
    }
    disconnect() {
        if (this.iframe) {
            this.iframe.contentWindow?.postMessage({
                type: 'INJPASS_DISCONNECT'
            }, this.embedOrigin);
            this.iframe.remove();
            this.iframe = null;
        }
        const backdrop = document.getElementById('injpass-backdrop');
        if (backdrop) {
            backdrop.remove();
        }
        if (this.messageHandler) {
            window.removeEventListener('message', this.messageHandler);
            this.messageHandler = null;
        }
        this.connected = false;
        this.connectedWallet = null;
        this.pendingRequests.clear();
        this.notifyDisconnectListeners();
    }
    onDisconnect(listener) {
        this.disconnectListeners.add(listener);
        return ()=>this.disconnectListeners.delete(listener);
    }
    notifyDisconnectListeners() {
        this.disconnectListeners.forEach((listener)=>{
            try {
                listener();
            } catch (error) {
                console.error('Error in disconnect listener:', error);
            }
        });
    }
    show() {
        if (this.iframe) {
            this.iframe.style.display = 'block';
        }
    }
    hide() {
        if (this.iframe) {
            this.iframe.style.display = 'none';
        }
    }
    getEthereumProvider() {
        const eventListeners = new Map();
        const rpcRequest = async (method, params = [])=>{
            if (!this.rpcUrl) {
                throw new Error(`INJ Pass provider: rpcUrl is required to handle "${method}". ` + 'Pass { rpcUrl } to InjPassConnector.');
            }
            const res = await fetch(this.rpcUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    jsonrpc: '2.0',
                    id: Date.now(),
                    method,
                    params
                })
            });
            const json = await res.json();
            if (json.error) {
                const err = new Error(json.error.message || `RPC error for ${method}`);
                if (typeof json.error.code === 'number') err.code = json.error.code;
                if (json.error.data !== undefined) err.data = json.error.data;
                throw err;
            }
            return json.result;
        };
        const ensureConnected = async ()=>{
            if (!this.connectedWallet) {
                await this.connect();
            }
            if (!this.connectedWallet) {
                throw new Error('INJ Pass wallet not connected');
            }
            return this.connectedWallet;
        };
        const toHex = (bytes)=>'0x' + Array.from(bytes).map((b)=>b.toString(16).padStart(2, '0')).join('');
        const provider = {
            isInjPass: true,
            isMetaMask: true,
            request: async ({ method, params = [] })=>{
                switch(method){
                    case 'eth_requestAccounts':
                        {
                            const wallet = await ensureConnected();
                            return [
                                wallet.address
                            ];
                        }
                    case 'eth_accounts':
                        return this.connectedWallet ? [
                            this.connectedWallet.address
                        ] : [];
                    case 'eth_chainId':
                        if (typeof this.chainId === 'number') return '0x' + this.chainId.toString(16);
                        return rpcRequest('eth_chainId', params);
                    case 'net_version':
                        if (typeof this.chainId === 'number') return this.chainId.toString();
                        return rpcRequest('net_version', params);
                    case 'eth_sendTransaction':
                        {
                            const wallet = await ensureConnected();
                            const tx = params[0] || {};
                            console.log('[INJ Pass SDK] eth_sendTransaction called:', {
                                to: tx.to,
                                value: tx.value,
                                dataLength: tx.data?.length
                            });
                            const txHash = await wallet.signer.sendTransaction({
                                to: tx.to ?? '',
                                data: tx.data,
                                value: tx.value,
                                gas: tx.gas
                            });
                            console.log('[INJ Pass SDK] eth_sendTransaction resolved, txHash:', txHash);
                            return txHash;
                        }
                    case 'personal_sign':
                    case 'eth_sign':
                        {
                            const wallet = await ensureConnected();
                            const message = method === 'personal_sign' ? params[0] : params[1];
                            const sig = await wallet.signer.signMessage(String(message));
                            return toHex(sig);
                        }
                    case 'eth_signTypedData':
                    case 'eth_signTypedData_v3':
                    case 'eth_signTypedData_v4':
                        {
                            const wallet = await ensureConnected();
                            const data = params[1] ?? params[0];
                            const sig = await wallet.signer.signMessage(typeof data === 'string' ? data : JSON.stringify(data), 'typed-data');
                            return toHex(sig);
                        }
                    case 'wallet_switchEthereumChain':
                    case 'wallet_addEthereumChain':
                        return null;
                    default:
                        return rpcRequest(method, params);
                }
            },
            on: (event, handler)=>{
                if (!eventListeners.has(event)) eventListeners.set(event, new Set());
                eventListeners.get(event).add(handler);
            },
            removeListener: (event, handler)=>{
                eventListeners.get(event)?.delete(handler);
            }
        };
        return provider;
    }
    createIframe(onError) {
        this.iframe = document.createElement('iframe');
        const embedUrl = new URL(this.config.embedUrl);
        embedUrl.searchParams.set('appOrigin', window.location.origin);
        this.iframe.src = embedUrl.toString();
        if (onError) {
            this.iframe.onerror = onError;
        }
        this.iframe.setAttribute('allow', 'publickey-credentials-get *; publickey-credentials-create *');
        this.iframe.style.border = 'none';
        this.iframe.style.borderRadius = '16px';
        this.iframe.style.boxShadow = 'none';
        this.iframe.style.background = 'transparent';
        this.iframe.style.backgroundColor = 'transparent';
        this.iframe.style.width = '0px';
        this.iframe.style.height = '0px';
        this.iframe.style.opacity = '0';
        this.iframe.style.pointerEvents = 'none';
        this.iframe.style.zIndex = '9999';
        this.iframe.style.transition = 'width 0.25s ease, height 0.25s ease, border-radius 0.25s ease, opacity 0.15s ease';
        this.iframe.style.overflow = 'hidden';
        this.iframe.setAttribute('allowtransparency', 'true');
        if (this.config.mode === 'floating') {
            this.iframe.style.position = 'fixed';
            Object.entries(this.config.position).forEach(([key, value])=>{
                this.iframe.style[key] = value;
            });
            document.body.appendChild(this.iframe);
        } else if (this.config.mode === 'modal') {
            this.iframe.style.position = 'fixed';
            this.iframe.style.top = '50%';
            this.iframe.style.left = '50%';
            this.iframe.style.transform = 'translate(-50%, -50%)';
            this.iframe.style.width = this.config.size.width;
            this.iframe.style.height = this.config.size.height;
            const backdrop = document.createElement('div');
            backdrop.style.position = 'fixed';
            backdrop.style.top = '0';
            backdrop.style.left = '0';
            backdrop.style.width = '100vw';
            backdrop.style.height = '100vh';
            backdrop.style.backgroundColor = 'rgba(0,0,0,0.5)';
            backdrop.style.zIndex = '9998';
            backdrop.id = 'injpass-backdrop';
            document.body.appendChild(backdrop);
            document.body.appendChild(this.iframe);
        } else if (this.config.mode === 'inline' && this.config.containerId) {
            const container = document.getElementById(this.config.containerId);
            if (!container) {
                throw new Error(`Container #${this.config.containerId} not found`);
            }
            this.iframe.style.width = '100%';
            this.iframe.style.height = '100%';
            container.appendChild(this.iframe);
        }
    }
}
class InjPassSigner {
    iframe;
    targetOrigin;
    requestCounter = 0;
    constructor(iframe, targetOrigin){
        this.iframe = iframe;
        this.targetOrigin = targetOrigin;
    }
    async signMessage(message, kind = 'message') {
        const requestId = `sign_${++this.requestCounter}_${Date.now()}`;
        return new Promise((resolve, reject)=>{
            const timeout = setTimeout(()=>{
                cleanup();
                reject(new Error('Signing timeout'));
            }, 30000);
            let resolved = false;
            const cleanup = ()=>{
                clearTimeout(timeout);
                window.removeEventListener('message', handler);
                try {
                    bc.close();
                } catch  {}
            };
            const handler = (event)=>{
                if (resolved) return;
                if (event.data.type === 'INJPASS_SIGN_RESPONSE' && event.data.requestId === requestId) {
                    resolved = true;
                    cleanup();
                    if (event.data.error) {
                        reject(new Error(event.data.error));
                    } else {
                        resolve(new Uint8Array(event.data.signature));
                    }
                }
            };
            let bc;
            try {
                bc = new BroadcastChannel('injpass_tx');
                bc.onmessage = (event)=>{
                    if (resolved) return;
                    if (event.data.type === 'SIGN_RESPONSE' && event.data.requestId === requestId) {
                        resolved = true;
                        cleanup();
                        if (event.data.error) {
                            reject(new Error(event.data.error));
                        } else {
                            resolve(new Uint8Array(event.data.signature));
                        }
                    }
                };
            } catch  {
                bc = {};
            }
            window.addEventListener('message', handler);
            this.iframe.contentWindow?.postMessage({
                type: 'INJPASS_SIGN_REQUEST',
                data: {
                    id: requestId,
                    message,
                    kind,
                    typedData: kind === 'typed-data' ? message : undefined
                }
            }, this.targetOrigin);
        });
    }
    async sendTransaction(tx) {
        const requestId = `tx_${++this.requestCounter}_${Date.now()}`;
        return new Promise((resolve, reject)=>{
            const timeout = setTimeout(()=>{
                cleanup();
                reject(new Error('Transaction timeout'));
            }, 120000);
            let resolved = false;
            const cleanup = ()=>{
                clearTimeout(timeout);
                window.removeEventListener('message', handler);
                try {
                    bc.close();
                } catch  {}
            };
            const handler = (event)=>{
                if (resolved) return;
                console.log('[INJ Pass SDK] TX message received:', {
                    type: event.data.type,
                    requestId: event.data.requestId,
                    expectedRequestId: requestId,
                    txHash: event.data.txHash,
                    error: event.data.error,
                    origin: event.origin
                });
                if (event.data.type === 'INJPASS_TX_RESPONSE' && event.data.requestId === requestId) {
                    resolved = true;
                    cleanup();
                    if (event.data.error) {
                        console.error('[INJ Pass SDK] TX rejected:', event.data.error);
                        reject(new Error(event.data.error));
                    } else {
                        console.log('[INJ Pass SDK] TX resolved with hash:', event.data.txHash);
                        resolve(event.data.txHash);
                    }
                }
            };
            let bc;
            try {
                bc = new BroadcastChannel('injpass_tx');
                bc.onmessage = (event)=>{
                    if (resolved) return;
                    console.log('[INJ Pass SDK] TX BroadcastChannel message:', {
                        type: event.data.type,
                        requestId: event.data.requestId,
                        expectedRequestId: requestId,
                        txHash: event.data.txHash,
                        error: event.data.error
                    });
                    if (event.data.type === 'TX_RESPONSE' && event.data.requestId === requestId) {
                        resolved = true;
                        cleanup();
                        if (event.data.error) {
                            console.error('[INJ Pass SDK] TX BroadcastChannel rejected:', event.data.error);
                            reject(new Error(event.data.error));
                        } else {
                            console.log('[INJ Pass SDK] TX BroadcastChannel resolved with hash:', event.data.txHash);
                            resolve(event.data.txHash);
                        }
                    }
                };
            } catch  {
                bc = {};
            }
            window.addEventListener('message', handler);
            this.iframe.contentWindow?.postMessage({
                type: 'INJPASS_TX_REQUEST',
                data: {
                    id: requestId,
                    tx
                }
            }, this.targetOrigin);
        });
    }
}
export { INJPASS_MINIAPP_CHANNEL, InjPassMiniAppConnector } from './miniapp.js';
