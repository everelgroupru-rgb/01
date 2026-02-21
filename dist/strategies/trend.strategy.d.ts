import { IndicatorValues } from '../services/indicators.service';
import { DataPoint } from '../services/indicators.service';
export declare function trendStrategy(indicators: IndicatorValues, regime: 'TREND' | 'RANGE' | 'WEAK_TREND', volRegime: 'LOW_VOL' | 'MED_VOL' | 'HIGH_VOL', data: DataPoint[]): 'BUY' | 'SELL' | 'HOLD';
//# sourceMappingURL=trend.strategy.d.ts.map