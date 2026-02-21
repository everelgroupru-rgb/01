import { DataPoint } from './indicators.service';
export interface BacktestResult {
    totalReturn: number;
    sharpeRatio: number;
    maxDrawdown: number;
    winRate: number;
    tradesCount: number;
    profitFactor: number;
    averageWin: number;
    averageLoss: number;
    finalBalance: number;
}
export interface Trade {
    entryTime: number;
    exitTime: number;
    entryPrice: number;
    exitPrice: number;
    size: number;
    side: 'BUY' | 'SELL';
    pnl: number;
    isWin: boolean;
}
export declare class BacktestingService {
    private predictor;
    private riskManager;
    runBacktest(data: DataPoint[], initialBalance?: number, riskPerTrade?: number): Promise<BacktestResult>;
    private simulateTrade;
    private calculateMetrics;
}
//# sourceMappingURL=backtesting.service.d.ts.map