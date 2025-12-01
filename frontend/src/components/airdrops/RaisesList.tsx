import { useLatestRaises } from '../../hooks/useAirdrops';
import { Loading } from '../common/Loading';

function formatAmount(amount: number | null): string {
  if (!amount) return 'Undisclosed';
  if (amount >= 1e9) return `$${(amount / 1e9).toFixed(1)}B`;
  if (amount >= 1e6) return `$${(amount / 1e6).toFixed(1)}M`;
  return `$${amount.toLocaleString()}`;
}

function formatDate(timestamp: number): string {
  return new Date(timestamp * 1000).toLocaleDateString('ko-KR', {
    month: 'short',
    day: 'numeric',
  });
}

export function RaisesList() {
  const { data: raises, isLoading, error } = useLatestRaises();

  if (isLoading) {
    return (
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">최신 펀딩</h3>
        <Loading />
      </div>
    );
  }

  if (error || !raises || raises.length === 0) {
    return null;
  }

  return (
    <div className="card">
      <h3 className="text-lg font-semibold mb-4 flex items-center">
        <span className="mr-2">💵</span>
        최신 펀딩 라운드
      </h3>
      <p className="text-xs text-gray-400 mb-4">
        최근 펀딩을 받은 프로젝트는 에어드랍 가능성이 높습니다.
      </p>
      <div className="space-y-3">
        {raises.slice(0, 15).map((raise: any, index: number) => (
          <div
            key={index}
            className="p-3 rounded-lg bg-crypto-dark/50 border border-crypto-border/50"
          >
            <div className="flex items-start justify-between mb-2">
              <div>
                <h4 className="font-medium text-white">{raise.name}</h4>
                <div className="text-xs text-gray-400">{raise.category}</div>
              </div>
              <div className="text-right">
                <div className="font-bold text-crypto-green">
                  {formatAmount(raise.amount)}
                </div>
                <div className="text-xs text-gray-400">{raise.round}</div>
              </div>
            </div>
            {raise.leadInvestors && raise.leadInvestors.length > 0 && (
              <div className="text-xs text-gray-400">
                <span className="text-gray-500">Lead: </span>
                {raise.leadInvestors.slice(0, 2).join(', ')}
              </div>
            )}
            {raise.chains && raise.chains.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {raise.chains.map((chain: string) => (
                  <span
                    key={chain}
                    className="text-xs px-1.5 py-0.5 rounded bg-crypto-border text-gray-300"
                  >
                    {chain}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
