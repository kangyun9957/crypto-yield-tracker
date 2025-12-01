import { useState } from 'react';
import { useActiveAirdrops, useUpcomingAirdrops } from '../hooks/useAirdrops';
import { AirdropCard } from '../components/airdrops/AirdropCard';
import { RaisesList } from '../components/airdrops/RaisesList';
import { Loading } from '../components/common/Loading';
import type { Airdrop } from '../types';

export function Airdrops() {
  const [filter, setFilter] = useState<'all' | 'active' | 'upcoming'>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<string>('all');

  const { data: activeAirdrops, isLoading: loadingActive } = useActiveAirdrops();
  const { data: upcomingAirdrops, isLoading: loadingUpcoming } = useUpcomingAirdrops();

  const isLoading = loadingActive || loadingUpcoming;

  // 에어드랍 합치기
  let airdrops: Airdrop[] = [];
  if (filter === 'all' || filter === 'active') {
    airdrops = [...(activeAirdrops || [])];
  }
  if (filter === 'all' || filter === 'upcoming') {
    airdrops = [...airdrops, ...(upcomingAirdrops || [])];
  }

  // 난이도 필터
  if (difficultyFilter !== 'all') {
    airdrops = airdrops.filter(a => a.difficulty === difficultyFilter);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white mb-2">에어드랍</h1>
        <p className="text-gray-400">
          활성화된 에어드랍 기회와 예정된 프로젝트를 확인하세요.
        </p>
      </div>

      {/* 필터 */}
      <div className="flex flex-wrap items-center gap-4">
        {/* 상태 필터 */}
        <div className="flex space-x-1">
          {[
            { value: 'all', label: '전체' },
            { value: 'active', label: '진행중' },
            { value: 'upcoming', label: '예정' },
          ].map(option => (
            <button
              key={option.value}
              onClick={() => setFilter(option.value as any)}
              className={`px-4 py-2 text-sm rounded-lg transition-colors ${
                filter === option.value
                  ? 'bg-crypto-primary text-white'
                  : 'bg-crypto-card text-gray-400 hover:text-white'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>

        {/* 난이도 필터 */}
        <select
          value={difficultyFilter}
          onChange={e => setDifficultyFilter(e.target.value)}
          className="bg-crypto-card border border-crypto-border rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-crypto-primary"
        >
          <option value="all">모든 난이도</option>
          <option value="easy">쉬움</option>
          <option value="medium">보통</option>
          <option value="hard">어려움</option>
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 에어드랍 목록 */}
        <div className="lg:col-span-2">
          {isLoading ? (
            <Loading />
          ) : airdrops.length === 0 ? (
            <div className="card text-center text-gray-400 py-12">
              해당하는 에어드랍이 없습니다.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {airdrops.map(airdrop => (
                <AirdropCard key={airdrop.id} airdrop={airdrop} />
              ))}
            </div>
          )}
        </div>

        {/* 사이드바 - 최신 펀딩 */}
        <div>
          <RaisesList />
        </div>
      </div>
    </div>
  );
}
