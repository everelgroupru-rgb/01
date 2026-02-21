import { ExecutorService } from './executor.service';
export declare class LiveRiskMonitorService {
    private executor;
    private dailyPnL;
    private dailyStartBalance;
    private lastPFCheck;
    private consecutiveLosses;
    constructor(executor: ExecutorService);
    hourlyCheck(): Promise<void>;
    updateDailyBalance(): Promise<void>;
    recordTradeOutcome(isWin: boolean): Promise<void>;
    checkConsecutiveLosses(maxLosses?: number): Promise<boolean>;
    getDailyPnL(): Promise<number>;
    getDailyStartBalance(): Promise<number>;
}
//# sourceMappingURL=live-risk-monitor.service.d.ts.map