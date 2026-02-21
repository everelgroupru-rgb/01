import { ConfigService } from '../services/config.service';
export declare class TelegramBotService {
    private bot;
    private config;
    private predictor;
    private executor;
    private backtester;
    private alerts;
    private monitor;
    private indicators;
    private activeSymbols;
    constructor(configService: ConfigService);
    private setupCommands;
    private generateMockData;
    private startMainLoop;
    init(): Promise<void>;
}
//# sourceMappingURL=telegram.bot.d.ts.map