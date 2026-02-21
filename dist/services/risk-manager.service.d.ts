export interface PositionSizeParams {
    accountBalance: number;
    riskPerTrade: number;
    stopLossDistance: number;
    entryPrice: number;
}
export declare class RiskManagerService {
    private consecutiveLosses;
    private lastLossDate;
    private dailyLossThreshold;
    private portfolioRiskThreshold;
    private maxConsecutiveLosses;
    private killSwitchActive;
    private pausedUntil;
    calculatePositionSize(params: PositionSizeParams): number;
    shouldBlockTrade(accountBalance: number, dailyPnL: number): Promise<boolean>;
    recordTradeOutcome(isWin: boolean): Promise<void>;
    private activateKillSwitch;
    pauseBot(durationHours?: number): Promise<void>;
    resumeBot(): Promise<void>;
    isBotPaused(): boolean;
}
//# sourceMappingURL=risk-manager.service.d.ts.map