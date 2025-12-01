import { useState } from 'react';
import { useYieldPools, useChains } from '../../hooks/useDefi';
import { TableSkeleton } from '../common/Loading';
import type { DEXPool } from '../../types';

function formatTVL(num: number): string {
  if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`;
  if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`;
  if (num >= 1e3) return `$${(num / 1e3).toFixed(1)}K`;
  return `$${num.toFixed(0)}`;
}

export function PoolTable() {
  const [selectedChain, setSelectedChain] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'apy' | 'tvl'>('apy');
  const [showStableOnly, setShowStableOnly] = useState(false);

  const { data: pools, isLoading, error } = useYieldPools(200);
  const { data: chains } = useChains();

  if (isLoading) {
    return <TableSkeleton rows={15} cols={6} />;
  }

  if (error || !pools) {
    return (
      <div className="card text-center text-gray-400">
        풀 데이터를 불러올 수 없습니다.
      </div>
    );
  }

  // 필터링
  let filteredPools = pools;
  if (selectedChain !== 'all') {
    filteredPools = filteredPools.filter(p => p.chain.toLowerCase() === selectedChain.toLowerCase());
  }
  if (showStableOnly) {
    filteredPools = filteredPools.filter(p => p.stablecoin);
  }

  // 정렬
  filteredPools = [...filteredPools].sort((a, b) => {
    if (sortBy === 'apy') return b.apy - a.apy;
    return b.tvlUsd - a.tvlUsd;
  });

  // 유니크 체인 목록
  const uniqueChains = Array.from(new Set(pools.map(p => p.chain))).sort();

  return (
    <div>
      {/* 필터 */}
      <div className="flex flex-wrap items-center gap-4 mb-6">
        {/* 체인 필터 */}
        <div className="flex items-center space-x-2">
          <label className="text-sm text-gray-400">체인:</label>
          <select
            value={selectedChain}
            onChange={e => setSelectedChain(e.target.value)}
            className="bg-crypto-card border border-crypto-border rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-crypto-primary"
          >
            <option value="all">전체</option>
            {uniqueChains.map(chain => (
              <option key={chain} value={chain}>{chain}</option>
            ))}
          </select>
        </div>

        {/* 정렬 */}
        <div className="flex items-center space-x-2">
          <label className="text-sm text-gray-400">정렬:</label>
          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value as 'apy' | 'tvl')}
            className="bg-crypto-card border border-crypto-border rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-crypto-primary"
          >
            <option value="apy">APY 높은순</option>
            <option value="tvl">TVL 높은순</option>
          </select>
        </div>

        {/* 스테이블코인 필터 */}
        <label className="flex items-center space-x-2 cursor-pointer">
          <input
            type="checkbox"
            checked={showStableOnly}
            onChange={e => setShowStableOnly(e.target.checked)}
            className="w-4 h-4 rounded border-crypto-border bg-crypto-card text-crypto-primary focus:ring-crypto-primary"
          />
          <span className="text-sm text-gray-300">스테이블코인만</span>
        </label>
      </div>

      {/* 결과 카운트 */}
      <div className="text-sm text-gray-400 mb-4">
        {filteredPools.length}개의 풀
      </div>

      {/* 테이블 */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-crypto-border">
              <th className="table-header text-left py-3 px-2">풀</th>
              <th className="table-header text-left py-3 px-2">프로젝트</th>
              <th className="table-header text-left py-3 px-2">체인</th>
              <th className="table-header text-right py-3 px-2">APY</th>
              <th className="table-header text-right py-3 px-2 hidden sm:table-cell">Base APY</th>
              <th className="table-header text-right py-3 px-2 hidden md:table-cell">Reward APY</th>
              <th className="table-header text-right py-3 px-2">TVL</th>
            </tr>
          </thead>
          <tbody>
            {filteredPools.slice(0, 100).map((pool: DEXPool) => (
              <tr
                key={pool.pool}
                className="border-b border-crypto-border/50 hover:bg-crypto-card/50 transition-colors"
              >
                <td className="py-4 px-2">
                  <div className="flex items-center space-x-2">
                    <span className="font-medium text-white">{pool.symbol}</span>
                    {pool.stablecoin && (
                      <span className="text-xs px-1.5 py-0.5 rounded bg-crypto-yellow/20 text-crypto-yellow">
                        Stable
                      </span>
                    )}
                  </div>
                </td>
                <td className="py-4 px-2 text-gray-300">{pool.project}</td>
                <td className="py-4 px-2">
                  <span className="text-xs px-2 py-1 rounded bg-crypto-border text-gray-300">
                    {pool.chain}
                  </span>
                </td>
                <td className="py-4 px-2 text-right">
                  <span className="font-mono text-crypto-green font-semibold">
                    {pool.apy.toFixed(2)}%
                  </span>
                </td>
                <td className="py-4 px-2 text-right font-mono text-gray-300 hidden sm:table-cell">
                  {pool.apyBase !== null ? `${pool.apyBase.toFixed(2)}%` : '-'}
                </td>
                <td className="py-4 px-2 text-right font-mono text-crypto-purple hidden md:table-cell">
                  {pool.apyReward !== null ? `${pool.apyReward.toFixed(2)}%` : '-'}
                </td>
                <td className="py-4 px-2 text-right text-gray-300">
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
