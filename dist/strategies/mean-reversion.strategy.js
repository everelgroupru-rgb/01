"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.meanReversionStrategy = void 0;
function meanReversionStrategy(indicators, regime, volRegime) {
    if (regime !== 'RANGE' || volRegime === 'HIGH_VOL') {
        return 'HOLD';
    }
    if (indicators.close < indicators.lowerBB && indicators.rsi < 30) {
        return 'BUY';
    }
    if (indicators.close > indicators.upperBB && indicators.rsi > 70) {
        return 'SELL';
    }
    return 'HOLD';
}
exports.meanReversionStrategy = meanReversionStrategy;
//# sourceMappingURL=mean-reversion.strategy.js.map