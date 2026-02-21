export interface TradeExecution {
    id: string;
    symbol: string;
    side: 'buy' | 'sell';
    amount: number;
    price: number;
    timestamp: number;
    status: 'filled' | 'partially_filled' | 'cancelled';
    fee?: number;
    cost?: number;
}
export declare class ExecutorService {
    private exchange;
    private riskManager;
    private sandboxMode;
    constructor(apiKey: string, secret: string, sandboxMode?: boolean);
    executeTrade(symbol: string, signal: 'BUY' | 'SELL' | 'HOLD', amount: number, price?: number): Promise<TradeExecution | null>;
    getAccountBalance(): Promise<number>;
    getCurrentPrice(symbol: string): Promise<number>;
    getOpenPositions(): Promise<any[]>;
    cancelOrder(orderId: string, symbol: string): Promise<boolean>;
}
//# sourceMappingURL=executor.service.d.ts.map