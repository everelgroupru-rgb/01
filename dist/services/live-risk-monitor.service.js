"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LiveRiskMonitorService = void 0;
class LiveRiskMonitorService {
    constructor(executor) {
        this.dailyPnL = 0;
        this.dailyStartBalance = 0;
        this.lastPFCheck = 0;
        this.consecutiveLosses = 0;
        this.executor = executor;
    }
    async hourlyCheck() {
        const currentBalance = await this.executor.getAccountBalance();
        if (this.dailyStartBalance > 0) {
            this.dailyPnL = currentBalance - this.dailyStartBalance;
        }
        const dailyLossThreshold = this.dailyStartBalance * 0.03;
        if (this.dailyPnL < -Math.abs(dailyLossThreshold)) {
            console.log(`Daily loss threshold exceeded: ${this.dailyPnL.toFixed(2)} USDT`);
        }
        if (this.lastPFCheck < 1.2) {
            console.log(`Profit Factor below threshold: ${this.lastPFCheck}`);
        }
    }
    async updateDailyBalance() {
        const currentBalance = await this.executor.getAccountBalance();
        this.dailyStartBalance = currentBalance;
        this.dailyPnL = 0;
    }
    async recordTradeOutcome(isWin) {
        if (!isWin) {
            this.consecutiveLosses++;
        }
        else {
            this.consecutiveLosses = 0;
        }
    }
    async checkConsecutiveLosses(maxLosses = 5) {
        return this.consecutiveLosses >= maxLosses;
    }
    async getDailyPnL() {
        return this.dailyPnL;
    }
    async getDailyStartBalance() {
        return this.dailyStartBalance;
    }
}
exports.LiveRiskMonitorService = LiveRiskMonitorService;
//# sourceMappingURL=live-risk-monitor.service.js.map