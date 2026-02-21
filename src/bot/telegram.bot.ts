import TelegramBot from 'node-telegram-bot-api';
import { ConfigService } from '../services/config.service';
import { PredictorService } from '../services/predictor.service';
import { ExecutorService } from '../services/executor.service';
import { BacktestingService } from '../services/backtesting.service';
import { TelegramAlertsService } from '../services/telegram-alerts.service';
import { LiveRiskMonitorService } from '../services/live-risk-monitor.service';
import { IndicatorsService, DataPoint } from '../services/indicators.service';

export class TelegramBotService {
  private bot: TelegramBot;
  private config: ConfigService;
  private predictor: PredictorService;
  private executor: ExecutorService;
  private backtester: BacktestingService;
  private alerts: TelegramAlertsService;
  private monitor: LiveRiskMonitorService;
  private indicators: IndicatorsService;
  private activeSymbols: string[] = ['BTCUSDT', 'ETHUSDT', 'SOLUSDT', 'BNBUSDT'];

  constructor(configService: ConfigService) {
    this.config = configService;
    const config = this.config.getConfig();
    
    this.bot = new TelegramBot(config.telegram.token, { polling: true });
    this.predictor = new PredictorService();
    this.executor = new ExecutorService(
      config.exchanges.binance.apiKey, 
      config.exchanges.binance.apiSecret, 
      config.trading.sandboxMode
    );
    this.backtester = new BacktestingService();
    this.alerts = new TelegramAlertsService(
      config.telegram.token, 
      config.telegram.chatIds
    );
    this.monitor = new LiveRiskMonitorService(this.executor);
    this.indicators = new IndicatorsService();
    
    this.setupCommands();
    this.startMainLoop();
  }

  private setupCommands(): void {
    this.bot.onText(/\/start/, async (msg) => {
      const chatId = msg.chat.id;
      await this.bot.sendMessage(chatId, 'Welcome to the Trading Bot! Use /signals to get trading signals.');
    });

    this.bot.onText(/\/signals (\w+)/, async (msg, match) => {
      const chatId = msg.chat.id;
      if (!match) return;
      const symbol = match[1].toUpperCase() + 'USDT';
      
      try {
        // In a real implementation, we would fetch live data for the symbol
        // For now, we'll use mock data
        const mockData: DataPoint[] = this.generateMockData();
        const prediction = await this.predictor.predictSignal(mockData);
        
        await this.bot.sendMessage(
          chatId, 
          `Signal for ${symbol}: ${prediction.signal} (Score: ${prediction.score.toFixed(2)})`
        );
      } catch (error: any) {
        await this.bot.sendMessage(chatId, `Error getting signal: ${error.message}`);
      }
    });

    this.bot.onText(/\/backtest (\w+) (\d{4}-\d{2}-\d{2}) (\d{4}-\d{2}-\d{2})/, async (msg, match) => {
      const chatId = msg.chat.id;
      if (!match) return;
      const symbol = match[1].toUpperCase() + 'USDT';
      const startDate = match[2];
      const endDate = match[3];
      
      try {
        // In a real implementation, we would fetch historical data for the specified period
        // For now, we'll use mock data
        const mockData: DataPoint[] = this.generateMockData(500);
        const result = await this.backtester.runBacktest(mockData);
        
        await this.bot.sendMessage(
          chatId,
          `Backtest Results for ${symbol} (${startDate} to ${endDate}):\n` +
          `Total Return: ${result.totalReturn.toFixed(2)}%\n` +
          `Win Rate: ${result.winRate.toFixed(2)}%\n` +
          `Max Drawdown: ${result.maxDrawdown.toFixed(2)}%\n` +
          `Profit Factor: ${result.profitFactor.toFixed(2)}\n` +
          `Trades: ${result.tradesCount}`
        );
      } catch (error: any) {
        await this.bot.sendMessage(chatId, `Error running backtest: ${error.message}`);
      }
    });

    this.bot.onText(/\/balance/, async (msg) => {
      const chatId = msg.chat.id;
      
      try {
        const balance = await this.executor.getAccountBalance();
        await this.bot.sendMessage(
          chatId, 
          `Account Balance: $${balance.toFixed(2)}`
        );
      } catch (error: any) {
        await this.bot.sendMessage(chatId, `Error getting balance: ${error.message}`);
      }
    });
  }

  private generateMockData(points: number = 300): DataPoint[] {
    const data: DataPoint[] = [];
    let price = 40000; // Starting price
    const now = Date.now();
    
    for (let i = points; i > 0; i--) {
      const timestamp = now - (i * 60 * 60 * 1000); // Hourly data
      const changePercent = (Math.random() - 0.5) * 0.05; // -2.5% to +2.5%
      const newPrice = price * (1 + changePercent);
      
      // Calculate high, low based on the price movement
      const high = newPrice * (1 + Math.random() * 0.02);
      const low = newPrice * (1 - Math.random() * 0.02);
      const open = price;
      const close = newPrice;
      const volume = 1000 + Math.random() * 9000; // Random volume
      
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

  private async startMainLoop(): Promise<void> {
    console.log('Starting main trading loop...');
    
    // Main trading loop - runs every minute
    setInterval(async () => {
      const tooManyLosses = await this.monitor.checkConsecutiveLosses();
      if (tooManyLosses) {
        await this.alerts.sendPauseAlert('Too many consecutive losses');
        return;
      }
      
      // Process each active symbol
      for (const symbol of this.activeSymbols) {
        try {
          // In a real implementation, we would fetch live data for the symbol
          const data = this.generateMockData();
          const prediction = await this.predictor.predictSignal(data);
          
          // Execute trade if not HOLD and score is high enough
          if (prediction.signal !== 'HOLD' && prediction.score >= 0.5) {
            // Get current price
            const currentPrice = await this.executor.getCurrentPrice(symbol);
            
            // Calculate position size based on risk management
            const balance = await this.executor.getAccountBalance();
            const riskPerTrade = 0.02; // 2% per trade
            const stopDistance = 2; // 2% stop loss
            
            const positionSize = (balance * riskPerTrade) / (currentPrice * stopDistance / 100);
            
            // Execute trade
            const trade = await this.executor.executeTrade(
              symbol,
              prediction.signal,
              positionSize / currentPrice, // Amount in base currency
              currentPrice
            );
            
            if (trade) {
              await this.alerts.sendTradeAlert(trade);
            }
          }
        } catch (error: any) {
          console.error(`Error processing symbol ${symbol}:`, error.message);
          await this.alerts.sendErrorAlert(`Error processing ${symbol}: ${error.message}`);
        }
      }
      
      // Perform hourly risk checks
      const now = new Date();
      if (now.getMinutes() === 0) { // Run every hour
        await this.monitor.hourlyCheck();
      }
    }, 60000); // Run every minute
  }

  async init(): Promise<void> {
    console.log('Telegram bot initialized and listening for commands...');
  }
}