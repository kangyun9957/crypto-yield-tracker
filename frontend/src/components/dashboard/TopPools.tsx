import { useTopAPYPools } from '../../hooks/useDefi';
import { Loading } from '../common/Loading';
import type { DEXPool } from '../../types';

function formatTVL(num: number): string {
  if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`;
  if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`;
  if (num >= 1e3) return `$${(num / 1e3).toFixed(1)}K`;
  return `$${num.toFixed(0)}`;
}

export function TopPools({ expanded = false }: { expanded?: boolean }) {
  const displayCount = expanded ? 15 : 10;
  const { data: pools, isLoading, error } = useTopAPYPools(500000, displayCount);

  if (isLoading) {
    return (
      <div className={expanded ? '' : 'card'}>
        {!expanded && <h3 className="text-lg font-semibold mb-4">최고 수익률 풀</h3>}
        <Loading />
      </div>
    );
  }

  if (error || !pools || pools.length === 0) {
    return null;
  }

  // 확장 버전 - 테이블 형태로 더 많은 정보 표시
  if (expanded) {
    return (
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-400 border-b border-crypto-border">
              <th className="pb-3 font-medium">풀</th>
              <th className="pb-3 font-medium">체인</th>
              <th className="pb-3 font-medium">프로토콜</th>
              <th className="pb-3 font-medium text-right">APY</th>
              <th className="pb-3 font-medium text-right">TVL</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-crypto-border/50">
            {pools.map((pool: DEXPool) => (
              <tr key={pool.pool} className="hover:bg-crypto-dark/30 transition-colors">
                <td className="py-3">
                  <span className="font-medium text-white">{pool.symbol}</span>
                </td>
                <td className="py-3">
                  <span className="text-xs px-2 py-0.5 rounded bg-crypto-border text-gray-300 capitalize">
                    {pool.chain}
                  </span>
                </td>
                <td className="py-3 text-gray-400">{pool.project}</td>
                <td className="py-3 text-right">
                  <span className="font-bold text-crypto-green">{pool.apy.toFixed(2)}%</span>
                </td>
                <td className="py-3 text-right text-gray-400">{formatTVL(pool.tvlUsd)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div className="card">
      <h3 className="text-lg font-semibold mb-4 flex items-center">
        <span className="mr-2">💰</span>
        최고 APY 풀
      </h3>
      <div className="space-y-3">
        {pools.map((pool: DEXPool) => (
          <div
            key={pool.pool}
            className="p-3 rounded-lg bg-crypto-dark/50 border border-crypto-border/50"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <span className="text-sm font-medium text-white">{pool.symbol}</span>
                <span className="text-xs px-2 py-0.5 rounded bg-crypto-border text-gray-300">
                  {pool.chain}
                </span>
              </div>
              <span className="text-lg font-bold text-crypto-green">
                {pool.apy.toFixed(2)}%
              </span>
            </div>
            <div className="flex items-center justify-between text-xs text-gray-400">
              <span>{pool.project}</span>
              <span>TVL: {formatTVL(pool.tvlUsd)}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
