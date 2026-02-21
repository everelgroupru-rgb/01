import * as tf from '@tensorflow/tfjs-node';
import { DataPoint, IndicatorValues } from './indicators.service';
import { detectRegime } from '../utils/regime-detector.util';
import { meanReversionStrategy } from '../strategies/mean-reversion.strategy';
import { trendStrategy } from '../strategies/trend.strategy';
import { breakoutStrategy } from '../strategies/breakout.strategy';

export interface PredictionResult {
  signal: 'BUY' | 'SELL' | 'HOLD';
  score: number;
}

export class PredictorService {
  private model: tf.LayersModel | null = null;

  async predictSignal(data: DataPoint[]): Promise<PredictionResult> {
    const indicators = new (await import('./indicators.service')).IndicatorsService().computeIndicators(data);
    const atrPercent = (indicators.atr / indicators.close) * 100;
    
    // Market filter: if ATR percent is too low, hold
    if (atrPercent < 1) {
      return { signal: 'HOLD', score: 0 };
    }
    
    const { regime, volRegime } = detectRegime(indicators, atrPercent);

    // Strategies with filters
    const meanSignal = meanReversionStrategy(indicators, regime, volRegime);
    const trendSignal = trendStrategy(indicators, regime, volRegime, data);
    const breakoutSignal = breakoutStrategy(indicators, regime, volRegime, data);

    // Weighted score
    let score = 0;
    if (meanSignal === 'BUY') score += 0.4;
    else if (meanSignal === 'SELL') score -= 0.4;
    if (trendSignal === 'BUY') score += 0.4;
    else if (trendSignal === 'SELL') score -= 0.4;
    if (breakoutSignal === 'BUY') score += 0.2;
    else if (breakoutSignal === 'SELL') score -= 0.2;

    let signal: 'BUY' | 'SELL' | 'HOLD' = 'HOLD';
    if (score > 0.5) signal = 'BUY';
    if (score < -0.5) signal = 'SELL';

    // ML confirm (LSTM + XGBoost for extra score boost, optional)
    const mlScore = await this.predictML(indicators); // Your hybrid code
    score += mlScore * 0.1; // Fine-tune

    return { signal, score: Math.abs(score) }; // For quality check
  }

  private async predictML(indicators: IndicatorValues): Promise<number> {
    // Placeholder for ML prediction
    // In a real implementation, this would use a trained model
    // to predict the direction based on indicators
    return 0.1; // Placeholder value
  }

  async trainModel(trainingData: DataPoint[]) {
    // Placeholder for model training
    // In a real implementation, this would train an LSTM model
    console.log('Training model...');
  }
}