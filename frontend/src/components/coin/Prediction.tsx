import { usePrediction } from '../../hooks/usePrediction';
import { Loading } from '../common/Loading';

interface PredictionProps {
  coinId: string;
}

function formatPrice(price: number): string {
  if (price >= 1) return `$${price.toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
  if (price >= 0.01) return `$${price.toFixed(4)}`;
  return `$${price.toFixed(8)}`;
}

export function Prediction({ coinId }: PredictionProps) {
  const { data: prediction, isLoading, error } = usePrediction(coinId);

  if (isLoading) {
    return (
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">가격 예측</h3>
        <Loading />
      </div>
    );
  }

  if (error || !prediction) {
    return (
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">가격 예측</h3>
        <p className="text-gray-400 text-sm">예측 데이터를 불러올 수 없습니다.</p>
      </div>
    );
  }

  const timeframeLabels: Record<string, string> = {
    '7d': '7일',
    '30d': '30일',
    '90d': '90일',
  };

  return (
    <div className="card">
      <h3 className="text-lg font-semibold mb-4 flex items-center">
        <span className="mr-2">🔮</span>
        AI 가격 예측
      </h3>

      <p className="text-xs text-gray-400 mb-4">
        * 기술적 분석 기반 예측입니다. 투자 조언이 아닙니다.
      </p>

      {/* 예측 카드 */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {prediction.predictions.map(pred => {
          const isUp = pred.changePercent >= 0;
          return (
            <div
              key={pred.timeframe}
              className="p-4 rounded-lg bg-crypto-dark/50 border border-crypto-border/50"
            >
              <div className="text-sm text-gray-400 mb-2">
                {timeframeLabels[pred.timeframe]}
              </div>
              <div className="text-lg font-bold text-white mb-1">
                {formatPrice(pred.predictedPrice)}
              </div>
              <div className={`text-sm font-medium ${isUp ? 'price-up' : 'price-down'}`}>
                {isUp ? '+' : ''}{pred.changePercent.toFixed(2)}%
              </div>
              <div className="mt-2">
                <div className="text-xs text-gray-400 mb-1">신뢰도</div>
                <div className="w-full bg-crypto-border rounded-full h-1.5">
                  <div
                    className="bg-crypto-primary h-1.5 rounded-full"
                    style={{ width: `${pred.confidence * 100}%` }}
                  />
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  {(pred.confidence * 100).toFixed(0)}%
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 분석 요소 */}
      <div>
        <h4 className="text-sm font-semibold text-gray-300 mb-3">분석 요소</h4>
        <div className="space-y-2">
          {prediction.factors.map((factor, index) => (
            <div
              key={index}
              className="flex items-center justify-between p-2 rounded bg-crypto-dark/30"
            >
              <span className="text-sm text-gray-300">{factor.name}</span>
              <span
                className={`text-xs px-2 py-0.5 rounded ${
                  factor.impact === 'positive'
                    ? 'bg-green-500/20 text-green-400'
                    : factor.impact === 'negative'
                    ? 'bg-red-500/20 text-red-400'
                    : 'bg-gray-500/20 text-gray-400'
                }`}
              >
                {factor.impact === 'positive' ? '호재' : factor.impact === 'negative' ? '악재' : '중립'}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
