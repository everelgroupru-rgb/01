"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RiskManagerService = void 0;
class RiskManagerService {
    constructor() {
        this.consecutiveLosses = 0;
        this.lastLossDate = null;
        this.dailyLossThreshold = 0.03;
        this.portfolioRiskThreshold = 0.05;
        this.maxConsecutiveLosses = 5;
        this.killSwitchActive = false;
        this.pausedUntil = null;
    }
    calculatePositionSize(params) {
        const baseRisk = params.accountBalance * params.riskPerTrade;
        const positionValue = baseRisk / (params.stopLossDistance / 100);
        return Math.min(positionValue, params.accountBalance * 0.1);
    }
    async shouldBlockTrade(accountBalance, dailyPnL) {
        if (this.killSwitchActive) {
            if (this.pausedUntil && new Date() < this.pausedUntil) {
                return true;
            }
            else {
                this.killSwitchActive = false;
                this.pausedUntil = null;
            }
        }
        if (dailyPnL < -Math.abs(accountBalance * this.dailyLossThreshold)) {
            await this.activateKillSwitch();
            return true;
        }
        if (this.consecutiveLosses >= this.maxConsecutiveLosses) {
            await this.activateKillSwitch();
            return true;
        }
        if (accountBalance < 0) {
            return true;
        }
        return false;
    }
    async recordTradeOutcome(isWin) {
        if (!isWin) {
            this.consecutiveLosses++;
            this.lastLossDate = new Date();
            if (this.consecutiveLosses >= this.maxConsecutiveLosses) {
                await this.activateKillSwitch();
            }
        }
        else {
            this.consecutiveLosses = 0;
        }
    }
    async activateKillSwitch() {
        this.killSwitchActive = true;
        this.pausedUntil = new Date();
        this.pausedUntil.setHours(this.pausedUntil.getHours() + 24);
        console.log(`Kill switch activated. Trading paused until ${this.pausedUntil}`);
    }
    async pauseBot(durationHours = 1) {
        this.pausedUntil = new Date();
        this.pausedUntil.setHours(this.pausedUntil.getHours() + durationHours);
        console.log(`Bot paused until ${this.pausedUntil}`);
    }
    async resumeBot() {
        this.pausedUntil = null;
        this.killSwitchActive = false;
        console.log('Bot resumed');
    }
    isBotPaused() {
        if (this.pausedUntil && new Date() < this.pausedUntil) {
            return true;
        }
        return false;
    }
}
exports.RiskManagerService = RiskManagerService;
//# sourceMappingURL=risk-manager.service.js.map