"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.breakoutStrategy = void 0;
function breakoutStrategy(indicators, regime, volRegime, data) {
    if (regime !== 'RANGE' || volRegime !== 'HIGH_VOL') {
        return 'HOLD';
    }
    const volumeSpike = indicators.volume > indicators.avgVolume * 1.5;
    if (volumeSpike && indicators.close > Math.max(...data.slice(-20).map(d => d.high))) {
        return 'BUY';
    }
    if (volumeSpike && indicators.close < Math.min(...data.slice(-20).map(d => d.low))) {
        return 'SELL';
    }
    return 'HOLD';
}
exports.breakoutStrategy = breakoutStrategy;
//# sourceMappingURL=breakout.strategy.js.map