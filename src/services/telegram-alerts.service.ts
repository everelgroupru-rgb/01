import TelegramBot from 'node-telegram-bot-api';
import { TradeExecution } from './executor.service';

export class TelegramAlertsService {
  private bot: TelegramBot;
  private chatIds: string[];

  constructor(token: string, chatIds: string[]) {
    this.bot = new TelegramBot(token, { polling: false });
    this.chatIds = chatIds;
  }

  async sendTradeAlert(trade: TradeExecution): Promise<void> {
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

  async sendErrorAlert(errorMessage: string): Promise<void> {
    const message = `
 ⚠️ ERROR ALERT ⚠️
${errorMessage}
    `;

    await this.sendMessage(message);
  }

  async sendPauseAlert(reason: string): Promise<void> {
    const message = `
 ⏸️ BOT PAUSED ⏸️
Reason: ${reason}
    `;

    await this.sendMessage(message);
  }

  async sendDailyReport(profit: number, tradesCount: number): Promise<void> {
    const message = `
 📊 DAILY REPORT 📊
Profit: $${profit.toFixed(2)}
Trades: ${tradesCount}
    `;

    await this.sendMessage(message);
  }

  private async sendMessage(message: string): Promise<void> {
    for (const chatId of this.chatIds) {
      try {
        await this.bot.sendMessage(chatId, message);
      } catch (error: any) {
        console.error('Error sending Telegram message:', error.message);
      }
    }
  }
}