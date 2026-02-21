import { IndicatorValues } from '../services/indicators.service';
import { DataPoint } from '../services/indicators.service';
export declare function breakoutStrategy(indicators: IndicatorValues, regime: 'TREND' | 'RANGE' | 'WEAK_TREND', volRegime: 'LOW_VOL' | 'MED_VOL' | 'HIGH_VOL', data: DataPoint[]): 'BUY' | 'SELL' | 'HOLD';
//# sourceMappingURL=breakout.strategy.d.ts.map