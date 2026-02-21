"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.IndicatorsService = void 0;
const technicalindicators_1 = require("technicalindicators");
class IndicatorsService {
    computeIndicators(data) {
        const closes = data.map(d => d.close);
        const highs = data.map(d => d.high);
        const lows = data.map(d => d.low);
        const volumes = data.map(d => d.volume);
        const ema200 = technicalindicators_1.EMA.calculate({ period: 200, values: closes });
        const ema50 = technicalindicators_1.EMA.calculate({ period: 50, values: closes });
        const rsi = technicalindicators_1.RSI.calculate({ period: 14, values: closes });
        const macd = technicalindicators_1.MACD.calculate({
            values: closes,
            fastPeriod: 12,
            slowPeriod: 26,
            signalPeriod: 9,
            SimpleMAOscillator: false,
            SimpleMASignal: false
        });
        const bb = technicalindicators_1.BollingerBands.calculate({
            period: 20,
            values: closes,
            stdDev: 2
        });
        const williamsR = technicalindicators_1.WilliamsR.calculate({
            high: highs,
            low: lows,
            close: closes,
            period: 14
        });
        const volumeMA = technicalindicators_1.SMA.calculate({ period: 20, values: volumes });
        const obv = technicalindicators_1.OBV.calculate({ close: closes, volume: volumes });
        const atr = technicalindicators_1.ATR.calculate({
            high: highs,
            low: lows,
            close: closes,
            period: 14
        });
        const adx = technicalindicators_1.ADX.calculate({
            high: highs,
            low: lows,
            close: closes,
            period: 14
        });
        return {
            close: closes[closes.length - 1],
            ema200: ema200[ema200.length - 1],
            ema50: ema50[ema50.length - 1],
            rsi: rsi[rsi.length - 1],
            macd: macd[macd.length - 1],
            lowerBB: bb[bb.length - 1].lower,
            upperBB: bb[bb.length - 1].upper,
            williamsR: williamsR[williamsR.length - 1],
            volume: volumes[volumes.length - 1],
            avgVolume: volumeMA[volumeMA.length - 1],
            obv: obv[obv.length - 1],
            atr: atr[atr.length - 1],
            adx: adx[adx.length - 1].adx
        };
    }
}
exports.IndicatorsService = IndicatorsService;
//# sourceMappingURL=indicators.service.js.map