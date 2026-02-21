"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TelegramBotService = void 0;
const node_telegram_bot_api_1 = __importDefault(require("node-telegram-bot-api"));
const predictor_service_1 = require("../services/predictor.service");
const executor_service_1 = require("../services/executor.service");
const backtesting_service_1 = require("../services/backtesting.service");
const telegram_alerts_service_1 = require("../services/telegram-alerts.service");
const live_risk_monitor_service_1 = require("../services/live-risk-monitor.service");
const indicators_service_1 = require("../services/indicators.service");
class TelegramBotService {
    constructor(configService) {
        this.activeSymbols = ['BTCUSDT', 'ETHUSDT', 'SOLUSDT', 'BNBUSDT'];
        this.config = configService;
        const config = this.config.getConfig();
        this.bot = new node_telegram_bot_api_1.default(config.telegram.token, { polling: true });
        this.predictor = new predictor_service_1.PredictorService();
        this.executor = new executor_service_1.ExecutorService(config.exchanges.binance.apiKey, config.exchanges.binance.apiSecret, config.trading.sandboxMode);
        this.backtester = new backtesting_service_1.BacktestingService();
        this.alerts = new telegram_alerts_service_1.TelegramAlertsService(config.telegram.token, config.telegram.chatIds);
        this.monitor = new live_risk_monitor_service_1.LiveRiskMonitorService(this.executor);
        this.indicators = new indicators_service_1.IndicatorsService();
        this.setupCommands();
        this.startMainLoop();
    }
    setupCommands() {
        this.bot.onText(/\/start/, async (msg) => {
            const chatId = msg.chat.id;
            await this.bot.sendMessage(chatId, 'Welcome to the Trading Bot! Use /signals to get trading signals.');
        });
        this.bot.onText(/\/signals (\w+)/, async (msg, match) => {
            const chatId = msg.chat.id;
            if (!match)
                return;
            const symbol = match[1].toUpperCase() + 'USDT';
            try {
                const mockData = this.generateMockData();
                const prediction = await this.predictor.predictSignal(mockData);
                await this.bot.sendMessage(chatId, `Signal for ${symbol}: ${prediction.signal} (Score: ${prediction.score.toFixed(2)})`);
            }
            catch (error) {
                await this.bot.sendMessage(chatId, `Error getting signal: ${error.message}`);
            }
        });
        this.bot.onText(/\/backtest (\w+) (\d{4}-\d{2}-\d{2}) (\d{4}-\d{2}-\d{2})/, async (msg, match) => {
            const chatId = msg.chat.id;
            if (!match)
                return;
            const symbol = match[1].toUpperCase() + 'USDT';
            const startDate = match[2];
            const endDate = match[3];
            try {
                const mockData = this.generateMockData(500);
                const result = await this.backtester.runBacktest(mockData);
                await this.bot.sendMessage(chatId, `Backtest Results for ${symbol} (${startDate} to ${endDate}):\n` +
                    `Total Return: ${result.totalReturn.toFixed(2)}%\n` +
                    `Win Rate: ${result.winRate.toFixed(2)}%\n` +
                    `Max Drawdown: ${result.maxDrawdown.toFixed(2)}%\n` +
                    `Profit Factor: ${result.profitFactor.toFixed(2)}\n` +
                    `Trades: ${result.tradesCount}`);
            }
            catch (error) {
                await this.bot.sendMessage(chatId, `Error running backtest: ${error.message}`);
            }
        });
        this.bot.onText(/\/balance/, async (msg) => {
            const chatId = msg.chat.id;
            try {
                const balance = await this.executor.getAccountBalance();
                await this.bot.sendMessage(chatId, `Account Balance: $${balance.toFixed(2)}`);
            }
            catch (error) {
                await this.bot.sendMessage(chatId, `Error getting balance: ${error.message}`);
            }
        });
    }
    generateMockData(points = 300) {
        const data = [];
        let price = 40000;
        const now = Date.now();
        for (let i = points; i > 0; i--) {
            const timestamp = now - (i * 60 * 60 * 1000);
            const changePercent = (Math.random() - 0.5) * 0.05;
            const newPrice = price * (1 + changePercent);
            const high = newPrice * (1 + Math.random() * 0.02);
            const low = newPrice * (1 - Math.random() * 0.02);
            const open = price;
            const close = newPrice;
            const volume = 1000 + Math.random() * 9000;
            data.push({
                timestamp,
                open,
                high,
                low,
                close,
                volume
            });
            price = newPrice;
        }
        return data;
    }
    async startMainLoop() {
        console.log('Starting main trading loop...');
        setInterval(async () => {
            const tooManyLosses = await this.monitor.checkConsecutiveLosses();
            if (tooManyLosses) {
                await this.alerts.sendPauseAlert('Too many consecutive losses');
                return;
            }
            for (const symbol of this.activeSymbols) {
                try {
                    const data = this.generateMockData();
                    const prediction = await this.predictor.predictSignal(data);
                    if (prediction.signal !== 'HOLD' && prediction.score >= 0.5) {
                        const currentPrice = await this.executor.getCurrentPrice(symbol);
                        const balance = await this.executor.getAccountBalance();
                        const riskPerTrade = 0.02;
                        const stopDistance = 2;
                        const positionSize = (balance * riskPerTrade) / (currentPrice * stopDistance / 100);
                        const trade = await this.executor.executeTrade(symbol, prediction.signal, positionSize / currentPrice, currentPrice);
                        if (trade) {
                            await this.alerts.sendTradeAlert(trade);
                        }
                    }
                }
                catch (error) {
                    console.error(`Error processing symbol ${symbol}:`, error.message);
                    await this.alerts.sendErrorAlert(`Error processing ${symbol}: ${error.message}`);
                }
            }
            const now = new Date();
            if (now.getMinutes() === 0) {
                await this.monitor.hourlyCheck();
            }
        }, 60000);
    }
    async init() {
        console.log('Telegram bot initialized and listening for commands...');
    }
}
exports.TelegramBotService = TelegramBotService;
//# sourceMappingURL=telegram.bot.js.map