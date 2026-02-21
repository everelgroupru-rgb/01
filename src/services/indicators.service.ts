import { 
  RSI, MACD, BollingerBands, EMA, 
  WilliamsR, SMA, OBV, ATR, ADX 
} from 'technicalindicators';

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

export class IndicatorsService {
  computeIndicators(data: DataPoint[]): IndicatorValues {
    const closes = data.map(d => d.close);
    const highs = data.map(d => d.high);
    const lows = data.map(d => d.low);
    const volumes = data.map(d => d.volume);

    const ema200 = EMA.calculate({ period: 200, values: closes });
    const ema50 = EMA.calculate({ period: 50, values: closes });
    const rsi = RSI.calculate({ period: 14, values: closes });
    const macd = MACD.calculate({
      values: closes,
      fastPeriod: 12,
      slowPeriod: 26,
      signalPeriod: 9,
      SimpleMAOscillator: false,
      SimpleMASignal: false
    });
    const bb = BollingerBands.calculate({ 
      period: 20, 
      values: closes, 
      stdDev: 2 
    });
    const williamsR = WilliamsR.calculate({ 
      high: highs, 
      low: lows, 
      close: closes, 
      period: 14 
    });
    const volumeMA = SMA.calculate({ period: 20, values: volumes });
    const obv = OBV.calculate({ close: closes, volume: volumes });
    const atr = ATR.calculate({ 
      high: highs, 
      low: lows, 
      close: closes, 
      period: 14 
    });
    const adx = ADX.calculate({ 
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