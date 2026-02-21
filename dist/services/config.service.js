"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConfigService = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
class ConfigService {
    getConfig() {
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
                riskPerTrade: 0.02,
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
    validateConfig(config) {
        const requiredFields = [
            config.telegram.token,
            config.exchanges.binance.apiKey,
            config.exchanges.binance.apiSecret
        ];
        return requiredFields.every(field => field !== '');
    }
}
exports.ConfigService = ConfigService;
//# sourceMappingURL=config.service.js.map