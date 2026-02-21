import { IndicatorValues } from '../services/indicators.service';
import { Regime } from '../utils/regime-detector.util';

export function meanReversionStrategy(
  indicators: IndicatorValues, 
  regime: 'TREND' | 'RANGE' | 'WEAK_TREND', 
  volRegime: 'LOW_VOL' | 'MED_VOL' | 'HIGH_VOL'
): 'BUY' | 'SELL' | 'HOLD' {
  // Only trade in ranging markets with low to medium volatility
  if (regime !== 'RANGE' || volRegime === 'HIGH_VOL') {
    return 'HOLD';
  }

  // Buy when price is below lower Bollinger Band and RSI is oversold
  if (indicators.close < indicators.lowerBB && indicators.rsi < 30) {
    return 'BUY';
  }

  // Sell when price is above upper Bollinger Band and RSI is overbought
  if (indicators.close > indicators.upperBB && indicators.rsi > 70) {
    return 'SELL';
  }

  return 'HOLD';
}