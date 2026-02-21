"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PredictorService = void 0;
const regime_detector_util_1 = require("../utils/regime-detector.util");
const mean_reversion_strategy_1 = require("../strategies/mean-reversion.strategy");
const trend_strategy_1 = require("../strategies/trend.strategy");
const breakout_strategy_1 = require("../strategies/breakout.strategy");
class PredictorService {
    constructor() {
        this.model = null;
    }
    async predictSignal(data) {
        const indicators = new (await Promise.resolve().then(() => __importStar(require('./indicators.service')))).IndicatorsService().computeIndicators(data);
        const atrPercent = (indicators.atr / indicators.close) * 100;
        if (atrPercent < 1) {
            return { signal: 'HOLD', score: 0 };
        }
        const { regime, volRegime } = (0, regime_detector_util_1.detectRegime)(indicators, atrPercent);
        const meanSignal = (0, mean_reversion_strategy_1.meanReversionStrategy)(indicators, regime, volRegime);
        const trendSignal = (0, trend_strategy_1.trendStrategy)(indicators, regime, volRegime, data);
        const breakoutSignal = (0, breakout_strategy_1.breakoutStrategy)(indicators, regime, volRegime, data);
        let score = 0;
        if (meanSignal === 'BUY')
            score += 0.4;
        else if (meanSignal === 'SELL')
            score -= 0.4;
        if (trendSignal === 'BUY')
            score += 0.4;
        else if (trendSignal === 'SELL')
            score -= 0.4;
        if (breakoutSignal === 'BUY')
            score += 0.2;
        else if (breakoutSignal === 'SELL')
            score -= 0.2;
        let signal = 'HOLD';
        if (score > 0.5)
            signal = 'BUY';
        if (score < -0.5)
            signal = 'SELL';
        const mlScore = await this.predictML(indicators);
        score += mlScore * 0.1;
        return { signal, score: Math.abs(score) };
    }
    async predictML(indicators) {
        return 0.1;
    }
    async trainModel(trainingData) {
        console.log('Training model...');
    }
}
exports.PredictorService = PredictorService;
//# sourceMappingURL=predictor.service.js.map