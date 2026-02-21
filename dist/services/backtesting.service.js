"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BacktestingService = void 0;
const predictor_service_1 = require("./predictor.service");
const risk_manager_service_1 = require("./risk-manager.service");
class BacktestingService {
    constructor() {
        this.predictor = new predictor_service_1.PredictorService();
        this.riskManager = new risk_manager_service_1.RiskManagerService();
    }
    async runBacktest(data, initialBalance = 10000, riskPerTrade = 0.02) {
        let balance = initialBalance;
        let peakBalance = initialBalance;
        let lowestBalance = initialBalance;
        const trades = [];
        const equityCurve = [initialBalance];
        const trainSize = Math.floor(data.length * 0.6);
        for (let i = trainSize; i < data.length - 1; i++) {
            const currentData = data.slice(Math.max(0, i - 300), i + 1);
            const prediction = await this.predictor.predictSignal(currentData);
            if (prediction.signal === 'HOLD' || prediction.score < 0.5) {
                equityCurve.push(balance);
                continue;
            }
            const atrPercent = (currentData[currentData.length - 1].high -
                currentData[currentData.length - 1].low) /
                currentData[currentData.length - 1].close * 100;
            const positionSize = this.riskManager.calculatePositionSize({
                accountBalance: balance,
                riskPerTrade: riskPerTrade,
                stopLossDistance: atrPercent * 2,
                entryPrice: currentData[currentData.length - 1].close
            });
            const entryPrice = currentData[currentData.length - 1].close;
            const trade = await this.simulateTrade(data, i, prediction.signal, entryPrice, positionSize, atrPercent);
            if (trade) {
                balance += trade.pnl;
                trades.push(trade);
                if (balance > peakBalance) {
                    peakBalance = balance;
                }
                if (balance < lowestBalance) {
                    lowestBalance = balance;
                }
                await this.riskManager.recordTradeOutcome(trade.isWin);
            }
            equityCurve.push(balance);
        }
        return this.calculateMetrics(trades, initialBalance, balance, equityCurve);
    }
    async simulateTrade(data, startIndex, signal, entryPrice, positionSize, atrPercent) {
        const stopDistance = atrPercent * 2;
        let stopPrice;
        if (signal === 'BUY') {
            stopPrice = entryPrice * (1 - stopDistance / 100);
        }
        else {
            stopPrice = entryPrice * (1 + stopDistance / 100);
        }
        let currentPosition = startIndex + 1;
        let highestSinceEntry = entryPrice;
        let lowestSinceEntry = entryPrice;
        while (currentPosition < data.length) {
            const currentCandle = data[currentPosition];
            if (signal === 'BUY' && currentCandle.high > highestSinceEntry) {
                highestSinceEntry = currentCandle.high;
                const newStop = highestSinceEntry * (1 - stopDistance / 100);
                if (newStop > stopPrice) {
                    stopPrice = newStop;
                }
            }
            if (signal === 'SELL' && currentCandle.low < lowestSinceEntry) {
                lowestSinceEntry = currentCandle.low;
                const newStop = lowestSinceEntry * (1 + stopDistance / 100);
                if (newStop < stopPrice) {
                    stopPrice = newStop;
                }
            }
            let exitPrice = null;
            if (signal === 'BUY') {
                if (currentCandle.low <= stopPrice) {
                    exitPrice = stopPrice;
                }
                else if (currentCandle.close < entryPrice * 0.95) {
                    exitPrice = currentCandle.close;
                }
                else if (currentCandle.close > entryPrice * 1.10) {
                    exitPrice = currentCandle.close;
                }
            }
            else {
                if (currentCandle.high >= stopPrice) {
                    exitPrice = stopPrice;
                }
                else if (currentCandle.close > entryPrice * 1.05) {
                    exitPrice = currentCandle.close;
                }
                else if (currentCandle.close < entryPrice * 0.90) {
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
    calculateMetrics(trades, initialBalance, finalBalance, equityCurve) {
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
        const wins = trades.filter(trade => trade.pnl > 0);
        const losses = trades.filter(trade => trade.pnl <= 0);
        const winRate = (wins.length / trades.length) * 100;
        const averageWin = wins.length > 0
            ? wins.reduce((sum, trade) => sum + trade.pnl, 0) / wins.length
            : 0;
        const averageLoss = losses.length > 0
            ? Math.abs(losses.reduce((sum, trade) => sum + trade.pnl, 0) / losses.length)
            : 0;
        const grossProfit = wins.reduce((sum, trade) => sum + trade.pnl, 0);
        const grossLoss = Math.abs(losses.reduce((sum, trade) => sum + trade.pnl, 0));
        const profitFactor = grossLoss !== 0 ? grossProfit / grossLoss : Infinity;
        const totalReturn = ((finalBalance - initialBalance) / initialBalance) * 100;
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
        const returns = [];
        for (let i = 1; i < equityCurve.length; i++) {
            returns.push((equityCurve[i] - equityCurve[i - 1]) / equityCurve[i - 1]);
        }
        const avgReturn = returns.reduce((sum, ret) => sum + ret, 0) / returns.length;
        const variance = returns.reduce((sum, ret) => sum + Math.pow(ret - avgReturn, 2), 0) / returns.length;
        const stdDev = Math.sqrt(variance);
        const sharpeRatio = stdDev !== 0 ? (avgReturn / stdDev) * Math.sqrt(252) : 0;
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
exports.BacktestingService = BacktestingService;
//# sourceMappingURL=backtesting.service.js.map