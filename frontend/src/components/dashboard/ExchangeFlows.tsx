import { useEthExchangeFlows } from '../../hooks/useDegen';
import { Loading } from '../common/Loading';

// 거래소 로고/아이콘
const exchangeIcons: Record<string, string> = {
  binance: '🟡',
  coinbase: '🔵',
  kraken: '🟣',
  okx: '⚫',
  bitfinex: '🟢',
  huobi: '🔵',
  kucoin: '🟢',
  bybit: '🟠',
  unknown: '⚪',
};

function formatAmount(amount: number): string {
  if (amount >= 1000) return `${(amount / 1000).toFixed(1)}K`;
  return amount.toFixed(2);
}

function formatTime(timestamp: number): string {
  const date = new Date(timestamp * 1000);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);

  if (diffMins < 1) return '방금';
  if (diffMins < 60) return `${diffMins}분 전`;
  if (diffMins < 1440) return `${Math.floor(diffMins / 60)}시간 전`;
  return `${Math.floor(diffMins / 1440)}일 전`;
}

// 프레셔 색상
const pressureColors = {
  BUY_PRESSURE: 'text-green-400 bg-green-500/20',
  SELL_PRESSURE: 'text-red-400 bg-red-500/20',
  BALANCED: 'text-gray-400 bg-gray-500/20',
};

const pressureLabels = {
  BUY_PRESSURE: '매수 압력',
  SELL_PRESSURE: '매도 압력',
  BALANCED: '균형',
};

const interpretationLabels = {
  ACCUMULATION: '축적 단계',
  DISTRIBUTION: '분배 단계',
  NEUTRAL: '중립',
};

export function ExchangeFlows() {
  const { data: flows, isLoading, error } = useEthExchangeFlows();

  if (isLoading) return <Loading />;
  if (error || !flows) {
    return (
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">거래소 유입/유출</h3>
        <p className="text-gray-400 text-sm">데이터를 불러올 수 없습니다.</p>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">ETH 거래소 유입/유출</h3>
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${pressureColors[flows.pressure]}`}>
          {pressureLabels[flows.pressure]}
        </span>
      </div>

      {/* 유입/유출 바 */}
      <div className="mb-4">
        <div className="flex justify-between text-xs mb-1">
          <span className="text-red-400">유입 {formatAmount(flows.inflow)} ETH</span>
          <span className="text-green-400">유출 {formatAmount(flows.outflow)} ETH</span>
        </div>
        <div className="h-3 bg-red-500/30 rounded-full overflow-hidden flex">
          <div
            className="h-full bg-green-500 transition-all duration-500"
            style={{
              width: `${flows.outflow / (flows.inflow + flows.outflow + 0.001) * 100}%`
            }}
          />
        </div>
        <div className="text-center mt-1">
          <span className={`text-sm font-medium ${flows.netFlow < 0 ? 'text-green-400' : 'text-red-400'}`}>
            순 {flows.netFlow < 0 ? '유출' : '유입'}: {formatAmount(Math.abs(flows.netFlow))} ETH
          </span>
        </div>
      </div>

      {/* 해석 */}
      <div className="p-3 bg-crypto-dark/50 rounded-lg mb-4">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-sm font-medium">{interpretationLabels[flows.interpretation]}</span>
        </div>
        <p className="text-xs text-gray-400">{flows.signal}</p>
      </div>

      {/* 거래소별 분석 */}
      {flows.exchangeBreakdown.length > 0 && (
        <div className="mb-4">
          <h4 className="text-sm font-medium text-gray-400 mb-2">거래소별</h4>
          <div className="space-y-2">
            {flows.exchangeBreakdown.slice(0, 5).map((ex) => (
              <div
                key={ex.exchange}
                className="flex items-center justify-between p-2 bg-crypto-dark/30 rounded"
              >
                <div className="flex items-center gap-2">
                  <span>{exchangeIcons[ex.exchange] || exchangeIcons.unknown}</span>
                  <span className="text-sm capitalize">{ex.exchange}</span>
                </div>
                <div className="text-right">
                  <span className={`text-sm font-mono ${ex.netFlow < 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {ex.netFlow < 0 ? '-' : '+'}{formatAmount(Math.abs(ex.netFlow))}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 최근 트랜잭션 */}
      {flows.recentTransactions.length > 0 && (
        <div>
          <h4 className="text-sm font-medium text-gray-400 mb-2">최근 대규모 이동</h4>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {flows.recentTransactions.slice(0, 5).map((tx) => (
              <div
                key={tx.hash}
                className="flex items-center justify-between p-2 bg-crypto-dark/30 rounded text-xs"
              >
                <div className="flex items-center gap-2">
                  <span className={tx.type === 'OUTFLOW' ? 'text-green-400' : 'text-red-400'}>
                    {tx.type === 'OUTFLOW' ? '↗' : '↙'}
                  </span>
                  <span className="capitalize">{tx.exchange}</span>
                </div>
                <div className="text-right">
                  <div className="font-mono">{formatAmount(tx.amount)} ETH</div>
                  <div className="text-gray-500">{formatTime(tx.timestamp)}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-3 text-xs text-gray-500 text-right">
        마지막 업데이트: {new Date(flows.lastUpdated).toLocaleTimeString('ko-KR')}
      </div>
    </div>
  );
}
