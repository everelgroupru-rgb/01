# Telegram Trading Bot

A sophisticated trading bot with machine learning capabilities, technical analysis indicators, backtesting functionality, and Telegram interface for real-time monitoring and control.

## Features

- **Technical Analysis**: Implements RSI, MACD, Bollinger Bands, Williams %R, ADX, ATR indicators
- **Machine Learning**: LSTM and XGBoost integration for price prediction
- **Multiple Strategies**: Mean reversion, trend following, and breakout strategies
- **Risk Management**: Dynamic position sizing, kill switch, trailing stops
- **Backtesting**: Walk-forward analysis with realistic simulations
- **Live Trading**: Execution via Binance API with sandbox mode
- **Telegram Interface**: Real-time alerts and command control
- **Monitoring**: Performance tracking and risk monitoring

## Prerequisites

- Node.js >= 18
- npm

## Installation

1. Clone the repository:
```bash
git clone https://github.com/everelgroupru-rgb/Telegram_Trading.git
cd Telegram_Trading
```

2. Install dependencies:
```bash
npm install
```

3. Copy environment file and configure:
```bash
cp .env.example .env
```

4. Edit `.env` file with your credentials:
```
TELEGRAM_BOT_TOKEN=your_token_from_BotFather
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_key
COINGECKO_API_KEY=your_coingecko_key
POLYGON_API_KEY=your_polygon_key
BINANCE_API_KEY=your_binance_key
BINANCE_SECRET=your_binance_secret
TELEGRAM_CHAT_ID=your_chat_id_for_alerts
```

## Usage

### Development
```bash
npm run dev
```

### Production Build
```bash
npm run build
npm start
```

### Commands

- `/start` - Start the bot
- `/signals <symbol>` - Get trading signals for a symbol (e.g., `/signals BTC`)
- `/backtest <symbol> <start_date> <end_date>` - Run backtest (e.g., `/backtest BTC 2023-01-01 2023-12-31`)
- `/balance` - Check account balance

## Architecture

### Core Components

- `PredictorService`: Combines ML models and technical indicators for signal generation
- `IndicatorsService`: Calculates technical analysis indicators
- `ExecutorService`: Handles live trade execution via CCXT
- `RiskManagerService`: Implements risk controls and position sizing
- `BacktestingService`: Performs walk-forward backtesting
- `TelegramBotService`: Handles Telegram interactions

### Strategy Ensemble

The bot uses an ensemble approach combining:

1. **Mean Reversion Strategy**: Active in ranging markets with low-medium volatility
2. **Trend Following Strategy**: Active in trending markets with high volatility
3. **Breakout Strategy**: Detects volume spikes and price breakouts

## Risk Management

- Dynamic position sizing based on volatility (1.5% in low vol, 0.5% in high vol)
- Portfolio risk limited to 5%
- Kill switch after 5 consecutive losses (pauses for 24 hours)
- Daily loss threshold of 3%
- Trailing stops based on ATR (2x ATR distance)

## Testing

Before going live, paper trade for 2-4 weeks to validate performance metrics:
- Expected win rate: 50-60%
- Profit factor: >1.5
- Maximum drawdown: <20%

## Deployment

### VPS Setup (Hetzner/DO)
```bash
# Install Node.js, Git, NPM
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs git npm

# Clone and setup
git clone https://github.com/everelgroupru-rgb/Telegram_Trading.git
cd Telegram_Trading
npm install
npm run build

# Use PM2 for process management
npm install -g pm2
pm2 start dist/index.js --name trading-bot
```

### Initial Capital Recommendation
- Start with $500 in sandbox mode
- Monitor performance for 2-4 weeks
- Move to live trading only after consistent results
- Scale gradually: after 3 months of stable performance, increase by $1k

## Important Disclaimers

- Trading cryptocurrencies is HIGH-RISK activity
- Only invest money you can afford to lose
- Past performance does not guarantee future results
- This bot is for educational purposes only
- Always paper trade before going live

## License

MIT