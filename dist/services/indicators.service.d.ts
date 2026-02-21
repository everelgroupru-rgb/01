export interface DataPoint {
    timestamp: number;
    open: number;
    high: number;
    low: number;
    close: number;
    volume: number;
}
export interface IndicatorValues {
    close: number;
    ema200: number;
    ema50: number;
    rsi: number;
    macd: any;
    lowerBB: number;
    upperBB: number;
    williamsR: number;
    volume: number;
    avgVolume: number;
    obv: number;
    atr: number;
    adx: any;
}
export declare class IndicatorsService {
    computeIndicators(data: DataPoint[]): IndicatorValues;
}
//# sourceMappingURL=indicators.service.d.ts.map