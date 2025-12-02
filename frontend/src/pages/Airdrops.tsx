import { useState } from 'react';
import { useActiveAirdrops, useUpcomingAirdrops } from '../hooks/useAirdrops';
import { useLiveAirdrops, useFundedProjects, useNoTokenProtocols } from '../hooks/useDegen';
import { AirdropCard } from '../components/airdrops/AirdropCard';
import { RaisesList } from '../components/airdrops/RaisesList';
import { AirdropScoring } from '../components/airdrops/AirdropScoring';
import { Loading } from '../components/common/Loading';
import type { Airdrop } from '../types';

function formatAmount(amount: number): string {
  if (amount >= 1e9) return `$${(amount / 1e9).toFixed(1)}B`;
  if (amount >= 1e6) return `$${(amount / 1e6).toFixed(0)}M`;
  return `$${amount.toLocaleString()}`;
}

function formatTVL(tvl: number): string {
  if (tvl >= 1e9) return `$${(tvl / 1e9).toFixed(2)}B`;
  if (tvl >= 1e6) return `$${(tvl / 1e6).toFixed(0)}M`;
  return `$${tvl.toLocaleString()}`;
}

export function Airdrops() {
  const [filter, setFilter] = useState<'all' | 'active' | 'upcoming'>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<string>('all');
  const [view, setView] = useState<'classic' | 'alpha'>('alpha');

  const { data: activeAirdrops, isLoading: loadingActive } = useActiveAirdrops();
  const { data: upcomingAirdrops, isLoading: loadingUpcoming } = useUpcomingAirdrops();

  // 새로운 Degen API 훅
  const { data: liveAirdrops, isLoading: loadingLive } = useLiveAirdrops();
  const { data: fundedProjects, isLoading: loadingFunded } = useFundedProjects();
  const { data: noTokenProtocols, isLoading: loadingNoToken } = useNoTokenProtocols();

  const isLoading = view === 'classic'
    ? (loadingActive || loadingUpcoming)
    : (loadingLive || loadingFunded || loadingNoToken);

  // Classic 에어드랍 합치기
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
          활성화된 에어드랍 기회와 잠재적 에어드랍 프로젝트를 확인하세요.
        </p>
      </div>

      {/* 뷰 전환 */}
      <div className="flex space-x-2">
        <button
          onClick={() => setView('alpha')}
          className={`px-4 py-2 text-sm rounded-lg transition-colors ${
            view === 'alpha'
              ? 'bg-crypto-primary text-white'
              : 'bg-crypto-card text-gray-400 hover:text-white'
          }`}
        >
          🔥 Alpha 정보
        </button>
        <button
          onClick={() => setView('classic')}
          className={`px-4 py-2 text-sm rounded-lg transition-colors ${
            view === 'classic'
              ? 'bg-crypto-primary text-white'
              : 'bg-crypto-card text-gray-400 hover:text-white'
          }`}
        >
          📋 클래식 뷰
        </button>
      </div>

      {view === 'alpha' ? (
        /* Alpha 뷰 - 새로운 외부 API 기반 */
        <div className="space-y-6">
          {/* AI 에어드랍 확률 분석 */}
          <AirdropScoring />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 메인 컨텐츠 */}
          <div className="lg:col-span-2 space-y-6">
            {/* 라이브 에어드랍 */}
            <div className="card">
              <h3 className="text-lg font-semibold mb-4 flex items-center">
                <span className="mr-2">🎁</span>
                라이브 에어드랍
              </h3>
              {loadingLive ? (
                <Loading />
              ) : !liveAirdrops || liveAirdrops.length === 0 ? (
                <p className="text-gray-400 text-sm text-center py-4">
                  현재 라이브 에어드랍이 없습니다.
                </p>
              ) : (
                <div className="space-y-3">
                  {liveAirdrops.map((airdrop: any, index: number) => (
                    <div
                      key={index}
                      className="p-4 rounded-lg bg-crypto-dark/50 border border-crypto-border/50 hover:border-crypto-primary/50 transition-colors"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h4 className="font-bold text-white">{airdrop.name}</h4>
                          <p className="text-sm text-gray-400">{airdrop.chain}</p>
                        </div>
                        {airdrop.estimatedValue && (
                          <span className="text-crypto-green font-bold">
                            ~{airdrop.estimatedValue}
                          </span>
                        )}
                      </div>
                      {airdrop.description && (
                        <p className="text-sm text-gray-300 mb-3">{airdrop.description}</p>
                      )}
                      {airdrop.endDate && (
                        <div className="text-xs text-gray-400">
                          마감: {new Date(airdrop.endDate).toLocaleDateString('ko-KR')}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 토큰 미발행 고TVL 프로토콜 */}
            <div className="card">
              <h3 className="text-lg font-semibold mb-4 flex items-center">
                <span className="mr-2">🎯</span>
                토큰 미발행 프로토콜 (에어드랍 예상)
              </h3>
              <p className="text-xs text-gray-400 mb-4">
                높은 TVL을 가진 토큰 미발행 프로토콜은 에어드랍 가능성이 높습니다.
              </p>
              {loadingNoToken ? (
                <Loading />
              ) : !noTokenProtocols || noTokenProtocols.length === 0 ? (
                <p className="text-gray-400 text-sm text-center py-4">
                  데이터를 불러오는 중입니다.
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {noTokenProtocols.slice(0, 12).map((protocol: any, index: number) => (
                    <div
                      key={index}
                      className="p-3 rounded-lg bg-crypto-dark/50 border-l-2 border-crypto-purple"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium text-white">{protocol.name}</span>
                        <span className="text-crypto-purple font-mono text-sm">
                          {formatTVL(protocol.tvl)}
                        </span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-xs text-gray-400">{protocol.category}</span>
                        {protocol.chains && protocol.chains.length > 0 && (
                          <span className="text-xs px-1.5 py-0.5 rounded bg-crypto-border text-gray-300">
                            {protocol.chains[0]}
                            {protocol.chains.length > 1 && ` +${protocol.chains.length - 1}`}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* 사이드바 */}
          <div className="space-y-6">
            {/* 최근 대규모 펀딩 */}
            <div className="card">
              <h3 className="text-lg font-semibold mb-4 flex items-center">
                <span className="mr-2">💰</span>
                최근 대규모 펀딩
              </h3>
              <p className="text-xs text-gray-400 mb-4">
                대규모 펀딩을 받은 프로젝트는 에어드랍 가능성이 높습니다.
              </p>
              {loadingFunded ? (
                <Loading />
              ) : !fundedProjects || fundedProjects.length === 0 ? (
                <p className="text-gray-400 text-sm text-center py-4">
                  데이터를 불러오는 중입니다.
                </p>
              ) : (
                <div className="space-y-3">
                  {fundedProjects.slice(0, 10).map((project: any, index: number) => (
                    <div
                      key={index}
                      className="p-3 rounded-lg bg-crypto-dark/50 border border-crypto-border/50"
                    >
                      <div className="flex items-start justify-between mb-1">
                        <span className="font-medium text-white">{project.name}</span>
                        <span className="font-bold text-crypto-green">
                          {formatAmount(project.amount)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-400">{project.round}</span>
                        <span
                          className={`text-xs px-1.5 py-0.5 rounded ${
                            project.airdropPotential === 'HIGH'
                              ? 'bg-green-500/20 text-green-400'
                              : project.airdropPotential === 'MEDIUM'
                              ? 'bg-yellow-500/20 text-yellow-400'
                              : 'bg-gray-500/20 text-gray-400'
                          }`}
                        >
                          {project.airdropPotential === 'HIGH' && '높음'}
                          {project.airdropPotential === 'MEDIUM' && '보통'}
                          {project.airdropPotential === 'LOW' && '낮음'}
                        </span>
                      </div>
                      {project.date && (
                        <div className="text-xs text-gray-500 mt-1">
                          {new Date(project.date).toLocaleDateString('ko-KR')}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 기존 RaisesList도 표시 */}
            <RaisesList />
          </div>
        </div>
        </div>
      ) : (
        /* Classic 뷰 - 기존 에어드랍 카드 */
        <>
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
        </>
      )}
    </div>
  );
}
