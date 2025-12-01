import { usePoolsByToken } from '../../hooks/useDefi';
import { Loading } from '../common/Loading';
import type { DEXPool } from '../../types';

interface CoinPoolsProps {
  symbol: string;
}

function formatTVL(num: number): string {
  if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`;
  if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`;
  if (num >= 1e3) return `$${(num / 1e3).toFixed(1)}K`;
  return `$${num.toFixed(0)}`;
}

export function CoinPools({ symbol }: CoinPoolsProps) {
  const { data: pools, isLoading, error } = usePoolsByToken(symbol);

  if (isLoading) {
    return (
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">관련 수익률 풀</h3>
        <Loading />
      </div>
    );
  }

  if (error || !pools || pools.length === 0) {
    return (
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">관련 수익률 풀</h3>
        <p className="text-gray-400 text-sm">관련 풀이 없습니다.</p>
      </div>
    );
  }

  return (
    <div className="card">
      <h3 className="text-lg font-semibold mb-4">관련 수익률 풀 ({pools.length}개)</h3>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-crypto-border">
              <th className="table-header text-left py-2">풀</th>
              <th className="table-header text-left py-2">체인</th>
              <th className="table-header text-right py-2">APY</th>
              <th className="table-header text-right py-2">TVL</th>
            </tr>
          </thead>
          <tbody>
            {pools.slice(0, 10).map((pool: DEXPool) => (
              <tr
                key={pool.pool}
                className="border-b border-crypto-border/50 hover:bg-crypto-dark/50"
              >
                <td className="py-3">
                  <div className="font-medium text-white">{pool.symbol}</div>
                  <div className="text-xs text-gray-400">{pool.project}</div>
                </td>
                <td className="py-3">
                  <span className="text-xs px-2 py-0.5 rounded bg-crypto-border text-gray-300">
                    {pool.chain}
                  </span>
                </td>
                <td className="py-3 text-right">
                  <span className="font-mono text-crypto-green font-semibold">
                    {pool.apy.toFixed(2)}%
                  </span>
                </td>
                <td className="py-3 text-right text-gray-300">
                  {formatTVL(pool.tvlUsd)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
