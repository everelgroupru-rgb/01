import dotenv from 'dotenv';
import { Config } from '../config/config.interface';

dotenv.config();

export class ConfigService {
  getConfig(): Config {
    return {
      telegram: {
        token: process.env.TELEGRAM_BOT_TOKEN || '',
        chatIds: process.env.TELEGRAM_CHAT_ID ? [process.env.TELEGRAM_CHAT_ID] : []
      },
      exchanges: {
        binance: {
          apiKey: process.env.BINANCE_API_KEY || '',
          apiSecret: process.env.BINANCE_SECRET || ''
        }
      },
      ml: {
        modelPath: './models/'
      },
      trading: {
        defaultAsset: 'BTCUSDT',
        leverage: 1,
        riskPerTrade: 0.02, // 2% per trade
        sandboxMode: true
      },
      db: {
        path: './db/trading_bot.db'
      },
      api: {
        coingecko: {
          apiKey: process.env.COINGECKO_API_KEY || ''
        },
        polygon: {
          apiKey: process.env.POLYGON_API_KEY || ''
        }
      }
    };
  }

  validateConfig(config: Config): boolean {
    const requiredFields = [
      config.telegram.token,
      config.exchanges.binance.apiKey,
      config.exchanges.binance.apiSecret
    ];

    return requiredFields.every(field => field !== '');
  }
}