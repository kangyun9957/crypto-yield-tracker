import { Link } from 'react-router-dom';
import { useTrendingCoins } from '../../hooks/useCrypto';
import { Loading } from '../common/Loading';

export function TrendingCoins() {
  const { data: trending, isLoading, error } = useTrendingCoins();

  if (isLoading) {
    return (
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">트렌딩</h3>
        <Loading />
      </div>
    );
  }

  if (error || !trending) {
    return null;
  }

  return (
    <div className="card">
      <h3 className="text-lg font-semibold mb-4 flex items-center">
        <span className="mr-2">🔥</span>
        트렌딩 코인
      </h3>
      <div className="space-y-3">
        {trending.slice(0, 7).map((coin: any, index: number) => (
          <Link
            key={coin.item.id}
            to={`/coin/${coin.item.id}`}
            className="flex items-center justify-between p-2 rounded-lg hover:bg-crypto-border/50 transition-colors group"
          >
            <div className="flex items-center space-x-3">
              <span className="text-gray-500 text-sm w-4">{index + 1}</span>
              <img
                src={coin.item.thumb}
                alt={coin.item.name}
                className="w-6 h-6 rounded-full"
              />
              <div>
                <span className="text-sm font-medium text-white group-hover:text-crypto-primary transition-colors">
                  {coin.item.name}
                </span>
                <span className="text-xs text-gray-400 ml-2 uppercase">
                  {coin.item.symbol}
                </span>
              </div>
            </div>
            <div className="text-xs text-gray-400">
              #{coin.item.market_cap_rank || '-'}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
