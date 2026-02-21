import { IndicatorValues } from '../services/indicators.service';

export interface Regime {
  regime: 'TREND' | 'RANGE' | 'WEAK_TREND';
  volRegime: 'LOW_VOL' | 'MED_VOL' | 'HIGH_VOL';
}

export function detectRegime(indicators: IndicatorValues, atrPercent: number): Regime {
  const regime = indicators.adx > 25 ? 'TREND' : indicators.adx < 20 ? 'RANGE' : 'WEAK_TREND';
  const volRegime = atrPercent < 1.5 ? 'LOW_VOL' : atrPercent > 3 ? 'HIGH_VOL' : 'MED_VOL';
  return { regime, volRegime };
}