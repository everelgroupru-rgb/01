import { IndicatorValues } from '../services/indicators.service';
export interface Regime {
    regime: 'TREND' | 'RANGE' | 'WEAK_TREND';
    volRegime: 'LOW_VOL' | 'MED_VOL' | 'HIGH_VOL';
}
export declare function detectRegime(indicators: IndicatorValues, atrPercent: number): Regime;
//# sourceMappingURL=regime-detector.util.d.ts.map