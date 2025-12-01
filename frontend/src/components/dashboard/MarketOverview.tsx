import { useMarketOverview } from '../../hooks/useCrypto';
import { CardSkeleton } from '../common/Loading';

function formatNumber(num: number, decimals = 2): string {
  if (num >= 1e12) return (num / 1e12).toFixed(decimals) + 'T';
  if (num >= 1e9) return (num / 1e9).toFixed(decimals) + 'B';
  if (num >= 1e6) return (num / 1e6).toFixed(decimals) + 'M';
  return num.toLocaleString();
}

export function MarketOverview() {
  const { data, isLoading, error } = useMarketOverview();

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <CardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="card text-center text-gray-400">
        시장 데이터를 불러올 수 없습니다.
      </div>
    );
  }

  const stats = [
    {
      label: '전체 시가총액',
      value: `$${formatNumber(data.totalMarketCap)}`,
      change: data.marketCapChange24h,
    },
    {
      label: '24시간 거래량',
      value: `$${formatNumber(data.totalVolume24h)}`,
    },
    {
      label: 'BTC 도미넌스',
      value: `${data.btcDominance.toFixed(1)}%`,
    },
    {
      label: 'ETH 도미넌스',
      value: `${data.ethDominance.toFixed(1)}%`,
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {stats.map((stat, index) => (
        <div key={index} className="card">
          <div className="text-sm text-gray-400 mb-1">{stat.label}</div>
          <div className="text-xl font-bold text-white">{stat.value}</div>
          {stat.change !== undefined && (
            <div className={`text-sm mt-1 ${stat.change >= 0 ? 'price-up' : 'price-down'}`}>
              {stat.change >= 0 ? '+' : ''}{stat.change.toFixed(2)}%
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
