# Comprehensive Roadmap: Telegram Trading Bot with ML Integration

## Общий Обзор Проекта

**Цель:** Создать Telegram-бота для торговых сигналов (BUY/SELL/HOLD) по крипте/акциям (BTC, ETH, SOL, BNB etc.), с ML (LSTM+XGBoost), индикаторами (RSI, MACD, Bollinger, Williams %R, ADX, ATR), ensemble стратегиями (mean reversion, trend, breakout), regime/vol detection, backtest (walk-forward), risk management (dynamic sizing, kill switch), deployment (VPS+PM2), live executor (ccxt+Binance), мониторинг (alerts, pauses), multi-asset, quality/market filters, trailing stops.

**Стек:** TypeScript, Node.js >=18, Supabase (DB/auth), CoinGecko/Polygon APIs, technicalindicators, tensorflow/tfjs-node, xgboost, ccxt (для trade), node-telegram-bot-api (бот), pm2.

**Риски:** Трейдинг — высокорискованный, только educational. Тести paper 2-4 недели перед live.

**Timeline:** 4-6 недель (фаза 1-2: 1 нед, 3-4: 2 нед, 5-6: 1-2 нед).

**Зависимости (добавь в package.json):** 
```bash
npm i typescript @types/node technicalindicators @tensorflow/tfjs-node xgboost ccxt node-telegram-bot-api @types/node-telegram-bot-api pm2 supabase --save
npm i -D ts-node
```

## Фаза 1: Базовая Настройка и Запуск (1-2 дня)

**Цель:** Склонировать репо, настроить env, запустить базовый бот без улучшений.

### Клон и Установка:
```bash
git clone https://github.com/everelgroupru-rgb/Telegram_Trading.git
cd Telegram_Trading
npm install
cp .env.example .env
```

### Заполни .env:
```
TELEGRAM_BOT_TOKEN=your_token_from_BotFather
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_key
COINGECKO_API_KEY=your_coingecko_key
POLYGON_API_KEY=your_polygon_key
BINANCE_API_KEY=your_binance_key (для future executor)
BINANCE_SECRET=your_binance_secret
TELEGRAM_CHAT_ID=your_chat_id_for_alerts
```

### Сборка и Запуск:
```bash
npm run build
npm run dev (тест) или npm start (prod)
```

### Тест: 
В TG /start, /signals BTC — должен ответить сигналом.

Тест: Проверь команды (/analyze, /subscribe). Если ошибки — лог в консоль.

## Фаза 2: Улучшения ML, Индикаторы и Стратегии (3-5 дней)

**Цель:** Добавить ML гибрид, новые индикаторы, ensemble, regime/vol detection, filters.

### Добавь Зависимости: 
```bash
npm i technicalindicators @tensorflow/tfjs-node xgboost
```

### indicators.ts (src/services/indicators.service.ts) — Расширь computeIndicators:

```typescript
import { RSI, MACD, BollingerBands, EMA, WilliamsR, SMA, OBV, ATR, ADX } from 'technicalindicators';

export function computeIndicators(data: DataPoint[]) {
  // ... (твой код из прошлого: closes, highs, lows, volumes)
  const ema200 = EMA.calculate({ period: 200, values: closes });
  const ema50 = EMA.calculate({ period: 50, values: closes });
  const rsi = RSI.calculate({ period: 14, values: closes });
  const macd = MACD.calculate({ 
    values: closes, 
    fastPeriod: 12, 
    slowPeriod: 26, 
    signalPeriod: 9,
    SimpleMAOscillator: false,
    SimpleMASignal: false
  });
  const bb = BollingerBands.calculate({ period: 20, values: closes, stdDev: 2 });
  const williamsR = WilliamsR.calculate({ high: highs, low: lows, close: closes, period: 14 });
  const volumeMA = SMA.calculate({ period: 20, values: volumes });
  const obv = OBV.calculate({ close: closes, volume: volumes });
  const atr = ATR.calculate({ high: highs, low: lows, close: closes, period: 14 });
  const adx = ADX.calculate({ high: highs, low: lows, close: closes, period: 14 });

  return {
    close: closes[closes.length - 1],
    ema200: ema200[ema200.length - 1],
    ema50: ema50[ema50.length - 1],
    rsi: rsi[rsi.length - 1],
    macd: macd[macd.length - 1],
    lowerBB: bb[bb.length - 1].lower,
    upperBB: bb[bb.length - 1].upper,
    williamsR: williamsR[williamsR.length - 1],
    volume: volumes[volumes.length - 1],
    avgVolume: volumeMA[volumeMA.length - 1],
    obv: obv[obv.length - 1],
    atr: atr[atr.length - 1],
    adx: adx[adx.length - 1].adx
  };
}
```

### regimeDetector.ts (src/utils/regime-detector.util.ts):

```typescript
export function detectRegime(indicators, atrPercent) {
  const regime = indicators.adx > 25 ? 'TREND' : indicators.adx < 20 ? 'RANGE' : 'WEAK_TREND';
  const volRegime = atrPercent < 1.5 ? 'LOW_VOL' : atrPercent > 3 ? 'HIGH_VOL' : 'MED_VOL';
  return { regime, volRegime };
}
```

### strategies/ (папка src/strategies/):
- meanReversion.ts: (твоя формула с фильтрами: only RANGE + LOW_VOL, atrPercent <1 skip)
- trend.ts: (MACD + EMA, only TREND + HIGH_VOL)
- breakout.ts: (OBV + volume spike, after RANGE)

### predictor.ts (src/predictor.service.ts): Гибрид ML + ensemble weighted score (>0.5 for quality filter).

```typescript
// Импорты стратегий и tf/xgb
export async function predictSignal(data) {
  const indicators = computeIndicators(data);
  const atrPercent = (indicators.atr / indicators.close) * 100;
  if (atrPercent < 1) return { signal: 'HOLD', score: 0 }; // Market filter
  const { regime, volRegime } = detectRegime(indicators, atrPercent);

  // Стратегии с фильтрами
  const meanSignal = meanReversionStrategy(indicators, regime, volRegime);
  const trendSignal = trendStrategy(indicators, regime, volRegime, data);
  const breakoutSignal = breakoutStrategy(indicators, regime, volRegime, data);

  // Weighted score
  let score = 0;
  if (meanSignal === 'BUY') score += 0.4; else if (meanSignal === 'SELL') score -= 0.4;
  if (trendSignal === 'BUY') score += 0.4; else if (trendSignal === 'SELL') score -= 0.4;
  if (breakoutSignal === 'BUY') score += 0.2; else if (breakoutSignal === 'SELL') score -= 0.2;

  let signal = 'HOLD';
  if (score > 0.5) signal = 'BUY';
  if (score < -0.5) signal = 'SELL';

  // ML confirm (LSTM + XGBoost for extra score boost, optional)
  const mlScore = await predictML(indicators); // Твой гибрид код
  score += mlScore * 0.1; // Fine-tune

  return { signal, score: Math.abs(score) }; // Для quality check
}
```

### Тест: 
npm run dev, проверь /signals BTC — сигналы с новыми индикаторами.

## Фаза 3: Backtest, Risk Management и Filters (3-5 дней)

**Цель:** Walk-forward backtest, dynamic risk, trailing stops, quality/market filters.

### backtest.ts (src/services/backtesting.service.ts): 
Walk-forward loop, fees/slippage, expectancy/PF calc, trailing stop simulation.
Используй код из прошлого (loop i=300, train/test, simulate trades с trailing: update stop на high - 2*ATR).

### riskManager.ts (src/services/risk-manager.service.ts): 
Dynamic sizing (low vol 1.5%, high 0.5%), portfolio risk <5%, kill switch (5 losses pause 24h), pauseBot func.
Интегрируй Filters: Уже в predictor (atrPercent <1 HOLD, score <0.5 HOLD).

### Тест: 
/backtest BTC 2023-01-01 2026-02-01 — ожидай win 50-60%, PF >1.5, DD <20%.

## Фаза 4: Live Executor, Мониторинг и Alerts (2-4 дня)

**Цель:** Ccxt для trades, мониторинг pnl/DD, alerts в TG.

### executor.ts (src/services/executor.service.ts): 
Ccxt Binance, market orders, sandbox=true для paper.

### liveRiskMonitor.ts (src/services/live-risk-monitor.service.ts): 
Hourly check, pause если daily loss >3%, PF <1.2.

### telegramAlerts.ts (src/services/telegram-alerts.service.ts): 
SendMessage на trades/errors/pauses.

### mainLoop в bot.ts: 
Loop по symbols (multi-asset), predict, execute if !paused.

### Тест: 
Sandbox mode, simulate trades — чек logs/trades.json.

## Фаза 5: Deployment и Scaling (2-3 дня)

### VPS Setup: 
Hetzner/DO, Ubuntu, install Node/git/npm/pm2.
```bash
git pull, npm i, npm run build
pm2 start dist/bot.js --name trading-bot
```

### Paper Trading: 
2-4 недели, monitor metrics. Если ok — sandbox=false, start $500.

### Scaling: 
После 3м stable — add capital +$1k, add assets (XRP/ADA).

### Мониторинг: 
Daily alerts, analyze trades.json — тюнь thresholds если DD >15%.

## Фаза 6: Финальный Тест и Handover (1 день)

### Full backtest на 4 assets: 
Ожидай return 70-120%, PF 2.0+, DD 10-15%.

### Документация: 
Этот roadmap + README update.

### Отдай агенту: 
"Реализуй по плану, тест paper first, report metrics".