import { useTechnicalAnalysis } from '../../hooks/useDegen';
import { Loading } from '../common/Loading';

interface Props {
  coinId: string;
}

// 신호 색상
const signalColors = {
  STRONG_BUY: 'text-green-400 bg-green-500/20',
  BUY: 'text-green-300 bg-green-500/10',
  NEUTRAL: 'text-gray-400 bg-gray-500/20',
  SELL: 'text-red-300 bg-red-500/10',
  STRONG_SELL: 'text-red-400 bg-red-500/20',
};

const signalLabels = {
  STRONG_BUY: '강력 매수',
  BUY: '매수',
  NEUTRAL: '중립',
  SELL: '매도',
  STRONG_SELL: '강력 매도',
};

const interpretationColors = {
  BULLISH: 'text-green-400',
  BEARISH: 'text-red-400',
  NEUTRAL: 'text-gray-400',
  OVERBOUGHT: 'text-red-400',
  OVERSOLD: 'text-green-400',
  SQUEEZE: 'text-yellow-400',
};

const interpretationLabels: Record<string, string> = {
  BULLISH: '강세',
  BEARISH: '약세',
  NEUTRAL: '중립',
  OVERBOUGHT: '과매수',
  OVERSOLD: '과매도',
  SQUEEZE: '수축',
  GOLDEN_CROSS: '골든크로스',
  DEATH_CROSS: '데드크로스',
  NONE: '-',
  BULLISH_DIVERGENCE: '강세 다이버전스',
  BEARISH_DIVERGENCE: '약세 다이버전스',
};

function IndicatorRow({
  name,
  value,
  interpretation,
  extra,
}: {
  name: string;
  value?: string | number;
  interpretation?: string;
  extra?: string;
}) {
  const interpColor = interpretation ? (interpretationColors as any)[interpretation] || 'text-gray-400' : '';
  const interpLabel = interpretation ? interpretationLabels[interpretation] || interpretation : '';

  return (
    <div className="flex items-center justify-between py-2 border-b border-gray-700/50 last:border-0">
      <span className="text-sm text-gray-400">{name}</span>
      <div className="flex items-center gap-2">
        {value !== undefined && (
          <span className="text-sm font-mono">{typeof value === 'number' ? value.toFixed(2) : value}</span>
        )}
        {interpretation && (
          <span className={`text-xs px-2 py-0.5 rounded ${interpColor}`}>
            {interpLabel}
          </span>
        )}
        {extra && <span className="text-xs text-gray-500">{extra}</span>}
      </div>
    </div>
  );
}

function SignalGauge({ bullish, bearish }: { bullish: number; bearish: number }) {
  const total = bullish + bearish;
  const bullishPercent = total > 0 ? (bullish / total) * 100 : 50;

  return (
    <div className="mt-3">
      <div className="flex justify-between text-xs mb-1">
        <span className="text-green-400">{bullish} 강세</span>
        <span className="text-red-400">{bearish} 약세</span>
      </div>
      <div className="h-2 bg-red-500/50 rounded-full overflow-hidden">
        <div
          className="h-full bg-green-500 transition-all duration-500"
          style={{ width: `${bullishPercent}%` }}
        />
      </div>
    </div>
  );
}

export function TechnicalAnalysis({ coinId }: Props) {
  const { data: analysis, isLoading, error } = useTechnicalAnalysis(coinId);

  if (isLoading) return <Loading />;
  if (error || !analysis) {
    return (
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">기술적 분석</h3>
        <p className="text-gray-400 text-sm">분석 데이터를 불러올 수 없습니다.</p>
      </div>
    );
  }

  const rsiValue = analysis.rsi.rsi[analysis.rsi.rsi.length - 1];
  const macdValue = analysis.macd.macd[analysis.macd.macd.length - 1];
  const signalValue = analysis.macd.signal[analysis.macd.signal.length - 1];
  const bbPercentB = analysis.bollingerBands.percentB[analysis.bollingerBands.percentB.length - 1];

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">기술적 분석</h3>
        <span className={`px-3 py-1 rounded-full text-sm font-medium ${signalColors[analysis.overallSignal]}`}>
          {signalLabels[analysis.overallSignal]}
        </span>
      </div>

      {/* 신호 게이지 */}
      <SignalGauge bullish={analysis.bullishSignals} bearish={analysis.bearishSignals} />

      {/* 요약 */}
      {analysis.summary && (
        <div className="mt-4 p-3 bg-crypto-dark/50 rounded-lg text-sm text-gray-300">
          {analysis.summary}
        </div>
      )}

      {/* 오실레이터 */}
      <div className="mt-6">
        <h4 className="text-sm font-medium text-gray-400 mb-2">오실레이터</h4>
        <div className="bg-crypto-dark/30 rounded-lg p-3">
          <IndicatorRow
            name="RSI (14)"
            value={isNaN(rsiValue) ? '-' : rsiValue.toFixed(2)}
            interpretation={analysis.rsi.interpretation}
            extra={analysis.rsi.divergence !== 'NONE' ? interpretationLabels[analysis.rsi.divergence] : undefined}
          />
          <IndicatorRow
            name="MACD"
            value={isNaN(macdValue) ? '-' : macdValue.toFixed(4)}
            interpretation={analysis.macd.interpretation}
            extra={analysis.macd.crossover !== 'NONE' ? interpretationLabels[analysis.macd.crossover] : undefined}
          />
          <IndicatorRow
            name="MACD Signal"
            value={isNaN(signalValue) ? '-' : signalValue.toFixed(4)}
          />
          <IndicatorRow
            name="BB %B"
            value={isNaN(bbPercentB) ? '-' : (bbPercentB * 100).toFixed(1) + '%'}
            interpretation={analysis.bollingerBands.interpretation}
          />
        </div>
      </div>

      {/* 이동평균 */}
      <div className="mt-4">
        <h4 className="text-sm font-medium text-gray-400 mb-2">이동평균</h4>
        <div className="bg-crypto-dark/30 rounded-lg p-3">
          <IndicatorRow
            name="SMA 20"
            value={analysis.sma20}
            interpretation={analysis.priceVsSma20 === 'ABOVE' ? 'BULLISH' : 'BEARISH'}
          />
          <IndicatorRow
            name="SMA 50"
            value={analysis.sma50}
            interpretation={analysis.priceVsSma50 === 'ABOVE' ? 'BULLISH' : 'BEARISH'}
          />
          <IndicatorRow
            name="SMA 200"
            value={isNaN(analysis.sma200) ? '-' : analysis.sma200}
            interpretation={!isNaN(analysis.sma200) ? (analysis.priceVsSma200 === 'ABOVE' ? 'BULLISH' : 'BEARISH') : undefined}
          />
          <IndicatorRow
            name="EMA 12"
            value={analysis.ema12}
          />
          <IndicatorRow
            name="EMA 26"
            value={analysis.ema26}
          />
        </div>
      </div>

      {/* 지표 해석 가이드 */}
      <div className="mt-4 text-xs text-gray-500 space-y-1">
        <p>* RSI: 70 이상 과매수, 30 이하 과매도</p>
        <p>* MACD: 시그널 상향 돌파 시 매수 신호</p>
        <p>* BB %B: 0 미만 하단 이탈, 100% 초과 상단 이탈</p>
      </div>
    </div>
  );
}
