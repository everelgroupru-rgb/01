import { ConfigService } from './services/config.service';
import { TelegramBotService } from './bot/telegram.bot';

async function bootstrap() {
  console.log('Starting Trading Bot...');
  
  const configService = new ConfigService();
  const config = configService.getConfig();
  
  // Validate configuration
  if (!configService.validateConfig(config)) {
    console.error('Invalid configuration. Please check your .env file.');
    process.exit(1);
  }
  
  console.log('Configuration validated successfully');
  
  // Initialize the Telegram bot
  const bot = new TelegramBotService(configService);
  await bot.init();
  
  console.log('Trading Bot started successfully!');
}

bootstrap().catch(console.error);