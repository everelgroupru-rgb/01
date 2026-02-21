import { TradeExecution } from './executor.service';
export declare class TelegramAlertsService {
    private bot;
    private chatIds;
    constructor(token: string, chatIds: string[]);
    sendTradeAlert(trade: TradeExecution): Promise<void>;
    sendErrorAlert(errorMessage: string): Promise<void>;
    sendPauseAlert(reason: string): Promise<void>;
    sendDailyReport(profit: number, tradesCount: number): Promise<void>;
    private sendMessage;
}
//# sourceMappingURL=telegram-alerts.service.d.ts.map