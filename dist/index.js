"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const config_service_1 = require("./services/config.service");
const telegram_bot_1 = require("./bot/telegram.bot");
async function bootstrap() {
    console.log('Starting Trading Bot...');
    const configService = new config_service_1.ConfigService();
    const config = configService.getConfig();
    if (!configService.validateConfig(config)) {
        console.error('Invalid configuration. Please check your .env file.');
        process.exit(1);
    }
    console.log('Configuration validated successfully');
    const bot = new telegram_bot_1.TelegramBotService(configService);
    await bot.init();
    console.log('Trading Bot started successfully!');
}
bootstrap().catch(console.error);
//# sourceMappingURL=index.js.map