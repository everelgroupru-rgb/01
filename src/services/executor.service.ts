import ccxt, { Exchange } from 'ccxt';
import { PredictionResult } from './predictor.service';
import { RiskManagerService } from './risk-manager.service';

export interface TradeExecution {
  id: string;
  symbol: string;
  side: 'buy' | 'sell';
  amount: number;
  price: number;
  timestamp: number;
  status: 'filled' | 'partially_filled' | 'cancelled';
  fee?: number;
  cost?: number;
}

export class ExecutorService {
  private exchange: Exchange;
  private riskManager: RiskManagerService;
  private sandboxMode: boolean;

  constructor(apiKey: string, secret: string, sandboxMode: boolean = true) {
    this.exchange = new ccxt.binance({
      apiKey: apiKey,
      secret: secret,
      timeout: 30000,
      enableRateLimit: true,
      sandboxMode: sandboxMode // Use Binance testnet if in sandbox mode
    });
    
    this.riskManager = new RiskManagerService();
    this.sandboxMode = sandboxMode;
  }

  async executeTrade(
    symbol: string,
    signal: 'BUY' | 'SELL' | 'HOLD',
    amount: number,
    price?: number
  ): Promise<TradeExecution | null> {
    if (signal === 'HOLD') {
      console.log('Signal is HOLD, skipping trade execution');
      return null;
    }

    // Check if bot is paused
    if (this.riskManager.isBotPaused()) {
      console.log('Bot is paused, skipping trade execution');
      return null;
    }

    try {
      // Convert signal to ccxt format
      const side: 'buy' | 'sell' = signal.toLowerCase() as 'buy' | 'sell';
      
      // Place market order
      const order = await this.exchange.createMarketOrder(symbol, side, amount);
      
      console.log(`Order placed: ${order.symbol} ${order.side} ${order.amount} at ${order.price}`);
      
      return {
        id: order.id,
        symbol: order.symbol,
        side: order.side as 'buy' | 'sell',
        amount: order.amount,
        price: order.price,
        timestamp: order.timestamp,
        status: order.status as 'filled' | 'partially_filled' | 'cancelled'
      };
    } catch (error: any) {
      console.error('Error executing trade:', error.message);
      return null;
    }
  }

  async getAccountBalance(): Promise<number> {
    try {
      const balance = await this.exchange.fetchBalance();
      return (balance.total as any).USDT || (balance.total as any).BUSD || 0;
    } catch (error: any) {
      console.error('Error fetching account balance:', error.message);
      return 0;
    }
  }

  async getCurrentPrice(symbol: string): Promise<number> {
    try {
      const ticker = await this.exchange.fetchTicker(symbol);
      return ticker.last as number;
    } catch (error: any) {
      console.error('Error fetching current price:', error.message);
      return 0;
    }
  }

  async getOpenPositions(): Promise<any[]> {
    try {
      // For spot trading, positions are typically not tracked the same way as futures
      // This would be more relevant for futures trading
      return [];
    } catch (error: any) {
      console.error('Error fetching open positions:', error.message);
      return [];
    }
  }

  async cancelOrder(orderId: string, symbol: string): Promise<boolean> {
    try {
      await this.exchange.cancelOrder(orderId, symbol);
      console.log(`Order ${orderId} cancelled`);
      return true;
    } catch (error: any) {
      console.error('Error cancelling order:', error.message);
      return false;
    }
  }
}