export interface PositionSizeParams {
  accountBalance: number;
  riskPerTrade: number; // e.g., 0.02 for 2%
  stopLossDistance: number; // in percentage points
  entryPrice: number;
}

export class RiskManagerService {
  private consecutiveLosses: number = 0;
  private lastLossDate: Date | null = null;
  private dailyLossThreshold = 0.03; // 3% daily loss threshold
  private portfolioRiskThreshold = 0.05; // 5% portfolio risk threshold
  private maxConsecutiveLosses = 5;
  private killSwitchActive = false;
  private pausedUntil: Date | null = null;

  calculatePositionSize(params: PositionSizeParams): number {
    // Dynamic sizing based on volatility
    // Low vol: 1.5%, High vol: 0.5%
    const baseRisk = params.accountBalance * params.riskPerTrade;
    const positionValue = baseRisk / (params.stopLossDistance / 100);
    
    return Math.min(positionValue, params.accountBalance * 0.1); // Max 10% of balance
  }

  async shouldBlockTrade(accountBalance: number, dailyPnL: number): Promise<boolean> {
    // Check if kill switch is active
    if (this.killSwitchActive) {
      if (this.pausedUntil && new Date() < this.pausedUntil) {
        return true;
      } else {
        // Reset kill switch after timeout
        this.killSwitchActive = false;
        this.pausedUntil = null;
      }
    }

    // Check daily loss threshold
    if (dailyPnL < -Math.abs(accountBalance * this.dailyLossThreshold)) {
      await this.activateKillSwitch();
      return true;
    }

    // Check consecutive losses
    if (this.consecutiveLosses >= this.maxConsecutiveLosses) {
      await this.activateKillSwitch();
      return true;
    }

    // Check portfolio risk
    if (accountBalance < 0) {
      return true; // Portfolio risk exceeded
    }

    return false;
  }

  async recordTradeOutcome(isWin: boolean) {
    if (!isWin) {
      this.consecutiveLosses++;
      this.lastLossDate = new Date();
      
      // If we reached max consecutive losses, activate kill switch
      if (this.consecutiveLosses >= this.maxConsecutiveLosses) {
        await this.activateKillSwitch();
      }
    } else {
      this.consecutiveLosses = 0; // Reset consecutive losses counter
    }
  }

  private async activateKillSwitch() {
    this.killSwitchActive = true;
    this.pausedUntil = new Date();
    this.pausedUntil.setHours(this.pausedUntil.getHours() + 24); // Pause for 24 hours
    
    console.log(`Kill switch activated. Trading paused until ${this.pausedUntil}`);
  }

  async pauseBot(durationHours: number = 1) {
    this.pausedUntil = new Date();
    this.pausedUntil.setHours(this.pausedUntil.getHours() + durationHours);
    
    console.log(`Bot paused until ${this.pausedUntil}`);
  }

  async resumeBot() {
    this.pausedUntil = null;
    this.killSwitchActive = false;
    
    console.log('Bot resumed');
  }

  isBotPaused(): boolean {
    if (this.pausedUntil && new Date() < this.pausedUntil) {
      return true;
    }
    
    return false;
  }
}