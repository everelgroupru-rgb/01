import { IndicatorValues } from '../services/indicators.service';
import { DataPoint } from '../services/indicators.service';

export function breakoutStrategy(
  indicators: IndicatorValues, 
  regime: 'TREND' | 'RANGE' | 'WEAK_TREND', 
  volRegime: 'LOW_VOL' | 'MED_VOL' | 'HIGH_VOL',
  data: DataPoint[]
): 'BUY' | 'SELL' | 'HOLD' {
  // Only trade after ranging markets when volume spikes
  if (regime !== 'RANGE' || volRegime !== 'HIGH_VOL') {
    return 'HOLD';
  }

  // Check for volume spike compared to average
  const volumeSpike = indicators.volume > indicators.avgVolume * 1.5;
  
  // Buy breakout above resistance (previous high) with volume
  if (volumeSpike && indicators.close > Math.max(...data.slice(-20).map(d => d.high))) {
    return 'BUY';
  }

  // Sell breakdown below support (previous low) with volume
  if (volumeSpike && indicators.close < Math.min(...data.slice(-20).map(d => d.low))) {
    return 'SELL';
  }

  return 'HOLD';
}