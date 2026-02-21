import { DataPoint } from './indicators.service';
export interface PredictionResult {
    signal: 'BUY' | 'SELL' | 'HOLD';
    score: number;
}
export declare class PredictorService {
    private model;
    predictSignal(data: DataPoint[]): Promise<PredictionResult>;
    private predictML;
    trainModel(trainingData: DataPoint[]): Promise<void>;
}
//# sourceMappingURL=predictor.service.d.ts.map