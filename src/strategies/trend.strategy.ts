import { IndicatorValues } from '../services/indicators.service';
import { DataPoint } from '../services/indicators.service';

export function trendStrategy(
  indicators: IndicatorValues, 
  regime: 'TREND' | 'RANGE' | 'WEAK_TREND', 
  volRegime: 'LOW_VOL' | 'MED_VOL' | 'HIGH_VOL',
  data: DataPoint[]
): 'BUY' | 'SELL' | 'HOLD' {
  // Only trade in trending markets with high volatility
  if (regime !== 'TREND' || volRegime !== 'HIGH_VOL') {
    return 'HOLD';
  }

  // Buy when EMA 50 is above EMA 200 (bullish crossover) and MACD is positive
  if (indicators.ema50 > indicators.ema200 && indicators.macd?.MACD > indicators.macd?.signal) {
    return 'BUY';
  }

  // Sell when EMA 50 is below EMA 200 (bearish crossover) and MACD is negative
  if (indicators.ema50 < indicators.ema200 && indicators.macd?.MACD < indicators.macd?.signal) {
    return 'SELL';
  }

  return 'HOLD';
}