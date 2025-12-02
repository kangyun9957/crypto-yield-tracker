import { useGasPrices, useFearGreedIndex } from '../../hooks/useDegen';

export function GasWidget() {
  const { data: gasPrices, isLoading: loadingGas } = useGasPrices();
  const { data: fearGreed, isLoading: loadingFG } = useFearGreedIndex();

  const ethGas = gasPrices?.find((g: any) => g.chain === 'ethereum');

  return (
    <div className="flex items-center space-x-4 text-sm">
      {/* 가스 */}
      <div className="flex items-center space-x-2">
        <span className="text-gray-400">Gas:</span>
        {loadingGas ? (
          <span className="text-gray-500">...</span>
        ) : ethGas ? (
          <span
            className={`font-mono ${
              ethGas.standard < 20
                ? 'text-crypto-green'
                : ethGas.standard < 50
                ? 'text-crypto-yellow'
                : 'text-crypto-red'
            }`}
          >
            {ethGas.standard} Gwei
          </span>
        ) : (
          <span className="text-gray-500">-</span>
        )}
      </div>

      {/* Fear & Greed */}
      <div className="flex items-center space-x-2">
        <span className="text-gray-400">F&G:</span>
        {loadingFG ? (
          <span className="text-gray-500">...</span>
        ) : fearGreed ? (
          <span
            className={`font-mono ${
              fearGreed.value < 25
                ? 'text-crypto-red'
                : fearGreed.value < 45
                ? 'text-orange-400'
                : fearGreed.value < 55
                ? 'text-gray-300'
                : fearGreed.value < 75
                ? 'text-crypto-green'
                : 'text-green-300'
            }`}
          >
            {fearGreed.value}
          </span>
        ) : (
          <span className="text-gray-500">-</span>
        )}
      </div>
    </div>
  );
}

export function GasCard({ compact = false }: { compact?: boolean }) {
  const { data: gasPrices, isLoading } = useGasPrices();

  const ethGas = gasPrices?.find((g: any) => g.chain === 'ethereum');

  if (isLoading) {
    return (
      <div className="card h-full flex flex-col justify-center">
        <div className="animate-pulse h-8 bg-crypto-border rounded"></div>
      </div>
    );
  }

  if (!gasPrices || gasPrices.length === 0) {
    return null;
  }

  // 컴팩트 버전
  if (compact) {
    return (
      <div className="card h-full flex flex-col justify-center">
        <div className="text-xs text-gray-400 mb-1">ETH Gas</div>
        <div className="flex items-center gap-2">
          <span className="text-lg">⛽</span>
          <span
            className={`text-xl font-bold font-mono ${
              ethGas?.standard < 20
                ? 'text-crypto-green'
                : ethGas?.standard < 50
                ? 'text-crypto-yellow'
                : 'text-crypto-red'
            }`}
          >
            {ethGas?.standard.toFixed(0) || '-'}
          </span>
          <span className="text-xs text-gray-400">Gwei</span>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <h3 className="text-lg font-semibold mb-4 flex items-center">
        <span className="mr-2">⛽</span>
        가스 가격
      </h3>
      <div className="space-y-3">
        {gasPrices.map((gas: any) => (
          <div
            key={gas.chain}
            className="flex items-center justify-between p-2 rounded bg-crypto-dark/50"
          >
            <span className="text-sm text-gray-300 capitalize">{gas.chain}</span>
            <div className="flex items-center space-x-3 text-sm font-mono">
              <span className="text-crypto-green">{gas.fast.toFixed(2)}</span>
              <span className="text-crypto-yellow">{gas.standard.toFixed(2)}</span>
              <span className="text-gray-400">{gas.slow.toFixed(2)}</span>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-3 flex justify-between text-xs text-gray-500">
        <span>Fast</span>
        <span>Standard</span>
        <span>Slow</span>
      </div>
    </div>
  );
}

export function FearGreedCard({ compact = false }: { compact?: boolean }) {
  const { data: fearGreed, isLoading } = useFearGreedIndex();

  if (isLoading || !fearGreed) {
    return (
      <div className="card h-full flex flex-col justify-center">
        <div className="animate-pulse h-8 bg-crypto-border rounded"></div>
      </div>
    );
  }

  const getColor = (value: number) => {
    if (value < 25) return 'text-red-500';
    if (value < 45) return 'text-orange-400';
    if (value < 55) return 'text-gray-300';
    if (value < 75) return 'text-green-400';
    return 'text-green-300';
  };

  const getEmoji = (classification: string) => {
    switch (classification.toLowerCase()) {
      case 'extreme fear':
        return '😱';
      case 'fear':
        return '😨';
      case 'neutral':
        return '😐';
      case 'greed':
        return '😊';
      case 'extreme greed':
        return '🤑';
      default:
        return '📊';
    }
  };

  const getLabel = (classification: string) => {
    switch (classification.toLowerCase()) {
      case 'extreme fear': return '극단적 공포';
      case 'fear': return '공포';
      case 'neutral': return '중립';
      case 'greed': return '탐욕';
      case 'extreme greed': return '극단적 탐욕';
      default: return classification;
    }
  };

  // 컴팩트 버전
  if (compact) {
    return (
      <div className="card h-full flex flex-col justify-center">
        <div className="text-xs text-gray-400 mb-1">Fear & Greed</div>
        <div className="flex items-center gap-2">
          <span className="text-lg">{getEmoji(fearGreed.classification)}</span>
          <span className={`text-xl font-bold ${getColor(fearGreed.value)}`}>
            {fearGreed.value}
          </span>
        </div>
        <div className="text-xs text-gray-400 mt-0.5">{getLabel(fearGreed.classification)}</div>
      </div>
    );
  }

  return (
    <div className="card">
      <h3 className="text-lg font-semibold mb-4">Fear & Greed Index</h3>
      <div className="text-center">
        <div className="text-5xl mb-2">{getEmoji(fearGreed.classification)}</div>
        <div className={`text-4xl font-bold ${getColor(fearGreed.value)}`}>
          {fearGreed.value}
        </div>
        <div className="text-gray-400 mt-1">{getLabel(fearGreed.classification)}</div>
      </div>
      {/* 게이지 바 */}
      <div className="mt-4">
        <div className="h-2 bg-gradient-to-r from-red-500 via-yellow-500 to-green-500 rounded-full">
          <div
            className="h-4 w-1 bg-white rounded-full relative -top-1 transition-all"
            style={{ marginLeft: `${fearGreed.value}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-gray-500 mt-1">
          <span>Extreme Fear</span>
          <span>Extreme Greed</span>
        </div>
      </div>
    </div>
  );
}
