"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.detectRegime = void 0;
function detectRegime(indicators, atrPercent) {
    const regime = indicators.adx > 25 ? 'TREND' : indicators.adx < 20 ? 'RANGE' : 'WEAK_TREND';
    const volRegime = atrPercent < 1.5 ? 'LOW_VOL' : atrPercent > 3 ? 'HIGH_VOL' : 'MED_VOL';
    return { regime, volRegime };
}
exports.detectRegime = detectRegime;
//# sourceMappingURL=regime-detector.util.js.map