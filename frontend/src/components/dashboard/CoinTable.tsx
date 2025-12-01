import { Link } from 'react-router-dom';
import { useCryptoList } from '../../hooks/useCrypto';
import { TableSkeleton } from '../common/Loading';
import type { CryptoPrice } from '../../types';

function formatPrice(price: number): string {
  if (price >= 1) return price.toLocaleString('en-US', { maximumFractionDigits: 2 });
  if (price >= 0.01) return price.toFixed(4);
  return price.toFixed(8);
}

function formatMarketCap(num: number): string {
  if (num >= 1e12) return `$${(num / 1e12).toFixed(2)}T`;
  if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`;
  if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`;
  return `$${num.toLocaleString()}`;
}

function MiniChart({ data }: { data: number[] }) {
  if (!data || data.length === 0) return null;

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const height = 32;
  const width = 100;
  const points = data.map((val, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - ((val - min) / range) * height;
    return `${x},${y}`;
  }).join(' ');

  const isUp = data[data.length - 1] >= data[0];

  return (
    <svg width={width} height={height} className="inline-block">
      <polyline
        points={points}
        fill="none"
        stroke={isUp ? '#3fb950' : '#f85149'}
        strokeWidth="1.5"
      />
    </svg>
  );
}

function PriceChange({ value }: { value: number | null }) {
  if (value === null || value === undefined) return <span className="text-gray-500">-</span>;
  const isUp = value >= 0;
  return (
    <span className={isUp ? 'price-up' : 'price-down'}>
      {isUp ? '+' : ''}{value.toFixed(2)}%
    </span>
  );
}

export function CoinTable() {
  const { data: coins, isLoading, error } = useCryptoList(50);

  if (isLoading) {
    return <TableSkeleton rows={10} cols={7} />;
  }

  if (error || !coins) {
    return (
      <div className="card text-center text-gray-400">
        코인 데이터를 불러올 수 없습니다.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-crypto-border">
            <th className="table-header text-left py-3 px-2">#</th>
            <th className="table-header text-left py-3 px-2">코인</th>
            <th className="table-header text-right py-3 px-2">가격</th>
            <th className="table-header text-right py-3 px-2">24h</th>
            <th className="table-header text-right py-3 px-2 hidden sm:table-cell">7d</th>
            <th className="table-header text-right py-3 px-2 hidden md:table-cell">시가총액</th>
            <th className="table-header text-right py-3 px-2 hidden lg:table-cell">7일 차트</th>
          </tr>
        </thead>
        <tbody>
          {coins.map((coin: CryptoPrice) => (
            <tr
              key={coin.id}
              className="border-b border-crypto-border/50 hover:bg-crypto-card/50 transition-colors"
            >
              <td className="py-4 px-2 text-gray-400 text-sm">{coin.market_cap_rank}</td>
              <td className="py-4 px-2">
                <Link to={`/coin/${coin.id}`} className="flex items-center space-x-3 group">
                  <img src={coin.image} alt={coin.name} className="w-8 h-8 rounded-full" />
                  <div>
                    <div className="font-medium text-white group-hover:text-crypto-primary transition-colors">
                      {coin.name}
                    </div>
                    <div className="text-xs text-gray-400 uppercase">{coin.symbol}</div>
                  </div>
                </Link>
              </td>
              <td className="py-4 px-2 text-right font-mono text-white">
                ${formatPrice(coin.current_price)}
              </td>
              <td className="py-4 px-2 text-right font-mono">
                <PriceChange value={coin.price_change_percentage_24h} />
              </td>
              <td className="py-4 px-2 text-right font-mono hidden sm:table-cell">
                <PriceChange value={coin.price_change_percentage_7d} />
              </td>
              <td className="py-4 px-2 text-right text-gray-300 hidden md:table-cell">
                {formatMarketCap(coin.market_cap)}
              </td>
              <td className="py-4 px-2 text-right hidden lg:table-cell">
                <MiniChart data={coin.sparkline_in_7d?.price || []} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
