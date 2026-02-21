"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TelegramAlertsService = void 0;
const node_telegram_bot_api_1 = __importDefault(require("node-telegram-bot-api"));
class TelegramAlertsService {
    constructor(token, chatIds) {
        this.bot = new node_telegram_bot_api_1.default(token, { polling: false });
        this.chatIds = chatIds;
    }
    async sendTradeAlert(trade) {
        const message = `
 TRADE EXECUTED 📈📉
Symbol: ${trade.symbol}
Side: ${trade.side.toUpperCase()}
Amount: ${trade.amount}
Price: $${trade.price.toFixed(2)}
Status: ${trade.status}
    `;
        await this.sendMessage(message);
    }
    async sendErrorAlert(errorMessage) {
        const message = `
 ⚠️ ERROR ALERT ⚠️
${errorMessage}
    `;
        await this.sendMessage(message);
    }
    async sendPauseAlert(reason) {
        const message = `
 ⏸️ BOT PAUSED ⏸️
Reason: ${reason}
    `;
        await this.sendMessage(message);
    }
    async sendDailyReport(profit, tradesCount) {
        const message = `
 📊 DAILY REPORT 📊
Profit: $${profit.toFixed(2)}
Trades: ${tradesCount}
    `;
        await this.sendMessage(message);
    }
    async sendMessage(message) {
        for (const chatId of this.chatIds) {
            try {
                await this.bot.sendMessage(chatId, message);
            }
            catch (error) {
                console.error('Error sending Telegram message:', error.message);
            }
        }
    }
}
exports.TelegramAlertsService = TelegramAlertsService;
//# sourceMappingURL=telegram-alerts.service.js.map