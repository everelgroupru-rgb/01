"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.trendStrategy = void 0;
function trendStrategy(indicators, regime, volRegime, data) {
    if (regime !== 'TREND' || volRegime !== 'HIGH_VOL') {
        return 'HOLD';
    }
    if (indicators.ema50 > indicators.ema200 && indicators.macd?.MACD > indicators.macd?.signal) {
        return 'BUY';
    }
    if (indicators.ema50 < indicators.ema200 && indicators.macd?.MACD < indicators.macd?.signal) {
        return 'SELL';
    }
    return 'HOLD';
}
exports.trendStrategy = trendStrategy;
//# sourceMappingURL=trend.strategy.js.map