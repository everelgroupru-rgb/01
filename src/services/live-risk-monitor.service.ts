import { ExecutorService } from './executor.service';

export class LiveRiskMonitorService {
  private executor: ExecutorService;
  private dailyPnL: number = 0;
  private dailyStartBalance: number = 0;
  private lastPFCheck: number = 0;
  private consecutiveLosses: number = 0;
  
  constructor(executor: ExecutorService) {
    this.executor = executor;
  }

  async hourlyCheck(): Promise<void> {
    const currentBalance = await this.executor.getAccountBalance();
    
    // Calculate daily P&L if we have a starting balance
    if (this.dailyStartBalance > 0) {
      this.dailyPnL = currentBalance - this.dailyStartBalance;
    }
    
    // Check if daily loss threshold is exceeded (>3%)
    const dailyLossThreshold = this.dailyStartBalance * 0.03;
    if (this.dailyPnL < -Math.abs(dailyLossThreshold)) {
      console.log(`Daily loss threshold exceeded: ${this.dailyPnL.toFixed(2)} USDT`);
      // Here we would typically pause the bot
    }
    
    // Check Profit Factor (should be >1.2)
    if (this.lastPFCheck < 1.2) {
      console.log(`Profit Factor below threshold: ${this.lastPFCheck}`);
      // Here we would typically pause the bot
    }
  }

  async updateDailyBalance(): Promise<void> {
    const currentBalance = await this.executor.getAccountBalance();
    this.dailyStartBalance = currentBalance;
    this.dailyPnL = 0;
  }

  async recordTradeOutcome(isWin: boolean): Promise<void> {
    if (!isWin) {
      this.consecutiveLosses++;
    } else {
      this.consecutiveLosses = 0;
    }
  }

  async checkConsecutiveLosses(maxLosses: number = 5): Promise<boolean> {
    return this.consecutiveLosses >= maxLosses;
  }

  async getDailyPnL(): Promise<number> {
    return this.dailyPnL;
  }

  async getDailyStartBalance(): Promise<number> {
    return this.dailyStartBalance;
  }
}