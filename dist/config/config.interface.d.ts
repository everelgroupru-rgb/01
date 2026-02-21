export interface Config {
    telegram: {
        token: string;
        chatIds: string[];
    };
    exchanges: {
        binance: {
            apiKey: string;
            apiSecret: string;
        };
    };
    ml: {
        modelPath: string;
    };
    trading: {
        defaultAsset: string;
        leverage: number;
        riskPerTrade: number;
        sandboxMode: boolean;
    };
    db: {
        path: string;
    };
    api: {
        coingecko: {
            apiKey: string;
        };
        polygon: {
            apiKey: string;
        };
    };
}
//# sourceMappingURL=config.interface.d.ts.map