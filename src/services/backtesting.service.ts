import { DataPoint } from './indicators.service';
import { PredictorService } from './predictor.service';
import { RiskManagerService } from './risk-manager.service';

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

export class BacktestingService {
  private predictor = new PredictorService();
  private riskManager = new RiskManagerService();

  async runBacktest(
    data: DataPoint[],
    initialBalance: number = 10000,
    riskPerTrade: number = 0.02 // 2% per trade
  ): Promise<BacktestResult> {
    let balance = initialBalance;
    let peakBalance = initialBalance;
    let lowestBalance = initialBalance;
    
    const trades: Trade[] = [];
    const equityCurve: number[] = [initialBalance];
    
    // Walk-forward analysis - use a rolling window for training/testing
    const trainSize = Math.floor(data.length * 0.6); // Use 60% for training initially
    
    for (let i = trainSize; i < data.length - 1; i++) {
      // Get a slice of data for the current prediction
      const currentData = data.slice(Math.max(0, i - 300), i + 1);
      
      // Predict signal
      const prediction = await this.predictor.predictSignal(currentData);
      
      // Skip if signal is HOLD or score is too low
      if (prediction.signal === 'HOLD' || prediction.score < 0.5) {
        equityCurve.push(balance);
        continue;
      }
      
      // Calculate ATR percent for trailing stop
      const atrPercent = (currentData[currentData.length - 1].high - 
                         currentData[currentData.length - 1].low) / 
                         currentData[currentData.length - 1].close * 100;
      
      // Calculate position size based on risk management
      const positionSize = this.riskManager.calculatePositionSize({
        accountBalance: balance,
        riskPerTrade: riskPerTrade,
        stopLossDistance: atrPercent * 2, // 2x ATR for stop loss
        entryPrice: currentData[currentData.length - 1].close
      });
      
      // Execute trade simulation
      const entryPrice = currentData[currentData.length - 1].close;
      const trade = await this.simulateTrade(
        data,
        i,
        prediction.signal,
        entryPrice,
        positionSize,
        atrPercent
      );
      
      if (trade) {
        balance += trade.pnl;
        trades.push(trade);
        
        // Track balance for drawdown calculations
        if (balance > peakBalance) {
          peakBalance = balance;
        }
        if (balance < lowestBalance) {
          lowestBalance = balance;
        }
        
        // Record trade outcome for risk management
        await this.riskManager.recordTradeOutcome(trade.isWin);
      }
      
      equityCurve.push(balance);
    }
    
    return this.calculateMetrics(trades, initialBalance, balance, equityCurve);
  }

  private async simulateTrade(
    data: DataPoint[],
    startIndex: number,
    signal: 'BUY' | 'SELL',
    entryPrice: number,
    positionSize: number,
    atrPercent: number
  ): Promise<Trade | null> {
    // Simulate trailing stop based on 2x ATR
    const stopDistance = atrPercent * 2;
    let stopPrice: number;
    
    if (signal === 'BUY') {
      stopPrice = entryPrice * (1 - stopDistance / 100);
    } else {
      stopPrice = entryPrice * (1 + stopDistance / 100);
    }
    
    // Simulate the trade forward until stop is hit or take profit
    let currentPosition = startIndex + 1;
    let highestSinceEntry = entryPrice;  // For BUY trailing stops
    let lowestSinceEntry = entryPrice;   // For SELL trailing stops
    
    while (currentPosition < data.length) {
      const currentCandle = data[currentPosition];
      
      // Update trailing stop for BUY positions
      if (signal === 'BUY' && currentCandle.high > highestSinceEntry) {
        highestSinceEntry = currentCandle.high;
        const newStop = highestSinceEntry * (1 - stopDistance / 100);
        if (newStop > stopPrice) {
          stopPrice = newStop;
        }
      }
      
      // Update trailing stop for SELL positions
      if (signal === 'SELL' && currentCandle.low < lowestSinceEntry) {
        lowestSinceEntry = currentCandle.low;
        const newStop = lowestSinceEntry * (1 + stopDistance / 100);
        if (newStop < stopPrice) {
          stopPrice = newStop;
        }
      }
      
      // Check if stop was hit
      let exitPrice: number | null = null;
      if (signal === 'BUY') {
        if (currentCandle.low <= stopPrice) {
          exitPrice = stopPrice;
        } else if (currentCandle.close < entryPrice * 0.95) { // 5% max loss
          exitPrice = currentCandle.close;
        } else if (currentCandle.close > entryPrice * 1.10) { // 10% take profit
          exitPrice = currentCandle.close;
        }
      } else {
        if (currentCandle.high >= stopPrice) {
          exitPrice = stopPrice;
        } else if (currentCandle.close > entryPrice * 1.05) { // 5% max loss
          exitPrice = currentCandle.close;
        } else if (currentCandle.close < entryPrice * 0.90) { // 10% take profit
          exitPrice = currentCandle.close;
        }
      }
      
      if (exitPrice !== null) {
        const pnl = signal === 'BUY' 
          ? (exitPrice - entryPrice) * (positionSize / entryPrice)
          : (entryPrice - exitPrice) * (positionSize / entryPrice);
          
        const isWin = pnl > 0;
        
        return {
          entryTime: data[startIndex].timestamp,
          exitTime: currentCandle.timestamp,
          entryPrice,
          exitPrice,
          size: positionSize,
          side: signal,
          pnl,
          isWin
        };
      }
      
      currentPosition++;
    }
    
    // If we reached the end without hitting stop or targets, close at last price
    if (currentPosition >= data.length) {
      const exitPrice = data[data.length - 1].close;
      const pnl = signal === 'BUY' 
        ? (exitPrice - entryPrice) * (positionSize / entryPrice)
        : (entryPrice - exitPrice) * (positionSize / entryPrice);
        
      const isWin = pnl > 0;
      
      return {
        entryTime: data[startIndex].timestamp,
        exitTime: data[data.length - 1].timestamp,
        entryPrice,
        exitPrice,
        size: positionSize,
        side: signal,
        pnl,
        isWin
      };
    }
    
    return null;
  }

  private calculateMetrics(
    trades: Trade[],
    initialBalance: number,
    finalBalance: number,
    equityCurve: number[]
  ): BacktestResult {
    if (trades.length === 0) {
      return {
        totalReturn: 0,
        sharpeRatio: 0,
        maxDrawdown: 0,
        winRate: 0,
        tradesCount: 0,
        profitFactor: 0,
        averageWin: 0,
        averageLoss: 0,
        finalBalance
      };
    }
    
    // Calculate wins and losses
    const wins = trades.filter(trade => trade.pnl > 0);
    const losses = trades.filter(trade => trade.pnl <= 0);
    
    // Win rate
    const winRate = (wins.length / trades.length) * 100;
    
    // Average win and loss
    const averageWin = wins.length > 0 
      ? wins.reduce((sum, trade) => sum + trade.pnl, 0) / wins.length 
      : 0;
      
    const averageLoss = losses.length > 0 
      ? Math.abs(losses.reduce((sum, trade) => sum + trade.pnl, 0) / losses.length) 
      : 0;
    
    // Profit factor
    const grossProfit = wins.reduce((sum, trade) => sum + trade.pnl, 0);
    const grossLoss = Math.abs(losses.reduce((sum, trade) => sum + trade.pnl, 0));
    const profitFactor = grossLoss !== 0 ? grossProfit / grossLoss : Infinity;
    
    // Total return
    const totalReturn = ((finalBalance - initialBalance) / initialBalance) * 100;
    
    // Max drawdown
    let peak = equityCurve[0];
    let maxDD = 0;
    
    for (const value of equityCurve) {
      if (value > peak) {
        peak = value;
      }
      
      const dd = ((peak - value) / peak) * 100;
      if (dd > maxDD) {
        maxDD = dd;
      }
    }
    
    // Sharpe ratio (simplified, assuming 0% risk-free rate)
    const returns = [];
    for (let i = 1; i < equityCurve.length; i++) {
      returns.push((equityCurve[i] - equityCurve[i-1]) / equityCurve[i-1]);
    }
    
    const avgReturn = returns.reduce((sum, ret) => sum + ret, 0) / returns.length;
    const variance = returns.reduce((sum, ret) => sum + Math.pow(ret - avgReturn, 2), 0) / returns.length;
    const stdDev = Math.sqrt(variance);
    const sharpeRatio = stdDev !== 0 ? (avgReturn / stdDev) * Math.sqrt(252) : 0; // Annualized
    
    return {
      totalReturn,
      sharpeRatio,
      maxDrawdown: maxDD,
      winRate,
      tradesCount: trades.length,
      profitFactor,
      averageWin,
      averageLoss,
      finalBalance
    };
  }
}