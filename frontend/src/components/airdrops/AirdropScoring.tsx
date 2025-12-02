import { useState } from 'react';
import { useTopAirdropCandidates, useProtocolProbability } from '../../hooks/useDegen';
import { Loading } from '../common/Loading';
import type { AirdropProbability } from '../../services/api';

function formatUsd(value: number): string {
  if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
  if (value >= 1e6) return `$${(value / 1e6).toFixed(0)}M`;
  if (value >= 1e3) return `$${(value / 1e3).toFixed(0)}K`;
  return `$${value.toFixed(0)}`;
}

// 확률 레벨별 색상
function getProbabilityColor(level: AirdropProbability['probabilityLevel']) {
  switch (level) {
    case 'VERY_HIGH': return 'text-green-400 bg-green-500/20 border-green-500/50';
    case 'HIGH': return 'text-emerald-400 bg-emerald-500/20 border-emerald-500/50';
    case 'MEDIUM': return 'text-yellow-400 bg-yellow-500/20 border-yellow-500/50';
    case 'LOW': return 'text-orange-400 bg-orange-500/20 border-orange-500/50';
    case 'VERY_LOW': return 'text-red-400 bg-red-500/20 border-red-500/50';
    default: return 'text-gray-400 bg-gray-500/20 border-gray-500/50';
  }
}

function getProbabilityText(level: AirdropProbability['probabilityLevel']) {
  switch (level) {
    case 'VERY_HIGH': return '매우 높음';
    case 'HIGH': return '높음';
    case 'MEDIUM': return '보통';
    case 'LOW': return '낮음';
    case 'VERY_LOW': return '매우 낮음';
    default: return '알 수 없음';
  }
}

function getConfidenceColor(confidence: 'HIGH' | 'MEDIUM' | 'LOW') {
  switch (confidence) {
    case 'HIGH': return 'text-blue-400';
    case 'MEDIUM': return 'text-gray-400';
    case 'LOW': return 'text-orange-400';
  }
}

function getPriorityColor(priority: 'HIGH' | 'MEDIUM' | 'LOW') {
  switch (priority) {
    case 'HIGH': return 'bg-red-500/20 text-red-400';
    case 'MEDIUM': return 'bg-yellow-500/20 text-yellow-400';
    case 'LOW': return 'bg-blue-500/20 text-blue-400';
  }
}

// 점수 게이지 컴포넌트
function ScoreGauge({ score, label }: { score: number; label: string }) {
  const getColor = () => {
    if (score >= 80) return 'bg-green-500';
    if (score >= 60) return 'bg-emerald-500';
    if (score >= 40) return 'bg-yellow-500';
    if (score >= 20) return 'bg-orange-500';
    return 'bg-red-500';
  };

  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="text-gray-400">{label}</span>
        <span className="text-white font-medium">{score}</span>
      </div>
      <div className="h-1.5 bg-crypto-dark rounded-full overflow-hidden">
        <div
          className={`h-full ${getColor()} transition-all duration-300`}
          style={{ width: `${score}%` }}
        />
      </div>
    </div>
  );
}

// 상세 모달 컴포넌트
function DetailModal({
  protocol,
  onClose,
}: {
  protocol: string;
  onClose: () => void;
}) {
  const { data: probability, isLoading, error } = useProtocolProbability(protocol);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70" onClick={onClose}>
      <div
        className="bg-crypto-card border border-crypto-border rounded-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white">
              {probability?.protocol || protocol} 에어드랍 분석
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white transition"
            >
              ✕
            </button>
          </div>

          {isLoading ? (
            <Loading />
          ) : error || !probability ? (
            <p className="text-gray-400 text-center py-8">분석 데이터를 불러올 수 없습니다.</p>
          ) : (
            <div className="space-y-6">
              {/* 메인 점수 */}
              <div className="text-center">
                <div className={`inline-block px-6 py-3 rounded-xl border ${getProbabilityColor(probability.probabilityLevel)}`}>
                  <div className="text-4xl font-bold">{probability.probabilityScore}</div>
                  <div className="text-sm">{getProbabilityText(probability.probabilityLevel)}</div>
                </div>
                <div className={`mt-2 text-sm ${getConfidenceColor(probability.confidence)}`}>
                  신뢰도: {probability.confidence === 'HIGH' ? '높음' : probability.confidence === 'MEDIUM' ? '보통' : '낮음'}
                </div>
              </div>

              {/* 분석 요소 */}
              <div className="card bg-crypto-dark/50">
                <h3 className="text-sm font-semibold text-gray-300 mb-4">분석 요소</h3>
                <div className="grid grid-cols-2 gap-4">
                  <ScoreGauge score={probability.factors.fundingScore} label="펀딩 규모" />
                  <ScoreGauge score={probability.factors.tvlScore} label="TVL" />
                  <ScoreGauge score={probability.factors.tokenlessScore} label="토큰 미발행" />
                  <ScoreGauge score={probability.factors.competitorScore} label="경쟁사 에어드랍" />
                  <ScoreGauge score={probability.factors.userGrowthScore} label="사용자 성장" />
                  <ScoreGauge score={probability.factors.teamScore} label="팀 배경" />
                  <ScoreGauge score={probability.factors.communityScore} label="커뮤니티" />
                  <ScoreGauge score={probability.factors.activityScore} label="활성도" />
                </div>
              </div>

              {/* 예상 가치 */}
              <div className="card bg-crypto-dark/50">
                <h3 className="text-sm font-semibold text-gray-300 mb-3">예상 에어드랍 가치</h3>
                <div className="flex items-center justify-between">
                  <div className="text-center flex-1">
                    <div className="text-gray-400 text-xs">최소</div>
                    <div className="text-lg font-bold text-red-400">{formatUsd(probability.estimatedValue.min)}</div>
                  </div>
                  <div className="text-center flex-1 border-x border-crypto-border">
                    <div className="text-gray-400 text-xs">예상 중앙값</div>
                    <div className="text-2xl font-bold text-green-400">{formatUsd(probability.estimatedValue.median)}</div>
                  </div>
                  <div className="text-center flex-1">
                    <div className="text-gray-400 text-xs">최대</div>
                    <div className="text-lg font-bold text-blue-400">{formatUsd(probability.estimatedValue.max)}</div>
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-2">{probability.estimatedValue.basis}</p>
              </div>

              {/* 최적 전략 */}
              <div className="card bg-crypto-dark/50">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold text-gray-300">최적 참여 전략</h3>
                  <span className={`text-xs px-2 py-1 rounded ${getPriorityColor(probability.optimalStrategy.priority)}`}>
                    {probability.optimalStrategy.priority === 'HIGH' ? '우선순위 높음' : probability.optimalStrategy.priority === 'MEDIUM' ? '보통' : '낮음'}
                  </span>
                </div>
                <ul className="space-y-2">
                  {probability.optimalStrategy.actions.map((action, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <span className="text-crypto-primary">→</span>
                      <span className="text-gray-300">{action}</span>
                    </li>
                  ))}
                </ul>
                <div className="flex gap-4 mt-4 text-xs text-gray-400">
                  <span>예상 비용: {probability.optimalStrategy.estimatedCost}</span>
                  <span>소요 시간: {probability.optimalStrategy.timeRequired}</span>
                </div>
              </div>

              {/* 상세 정보 */}
              <div className="card bg-crypto-dark/50">
                <h3 className="text-sm font-semibold text-gray-300 mb-3">상세 정보</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">카테고리</span>
                    <span className="text-white">{probability.category}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">체인</span>
                    <span className="text-white">{probability.chain}</span>
                  </div>
                  {probability.details.tvl && (
                    <div className="flex justify-between">
                      <span className="text-gray-400">TVL</span>
                      <span className="text-white">{formatUsd(probability.details.tvl)}</span>
                    </div>
                  )}
                  {probability.details.fundingAmount && (
                    <div className="flex justify-between">
                      <span className="text-gray-400">총 펀딩</span>
                      <span className="text-white">{formatUsd(probability.details.fundingAmount)}</span>
                    </div>
                  )}
                  {probability.details.fundingRound && (
                    <div className="flex justify-between">
                      <span className="text-gray-400">최근 라운드</span>
                      <span className="text-white">{probability.details.fundingRound}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-400">토큰 상태</span>
                    <span className={probability.details.hasToken ? 'text-red-400' : 'text-green-400'}>
                      {probability.details.hasToken ? '발행됨' : '미발행'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">예상 시점</span>
                    <span className="text-white">{probability.estimatedTimeline}</span>
                  </div>
                </div>
              </div>

              {/* 투자자 */}
              {probability.details.investors && probability.details.investors.length > 0 && (
                <div className="card bg-crypto-dark/50">
                  <h3 className="text-sm font-semibold text-gray-300 mb-3">투자자</h3>
                  <div className="flex flex-wrap gap-2">
                    {probability.details.investors.slice(0, 10).map((investor, i) => (
                      <span key={i} className="px-2 py-1 text-xs bg-crypto-border rounded text-gray-300">
                        {investor}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* 리스크 */}
              {probability.risks.length > 0 && (
                <div className="card bg-crypto-dark/50 border-l-2 border-red-500">
                  <h3 className="text-sm font-semibold text-red-400 mb-3">리스크 요소</h3>
                  <ul className="space-y-1">
                    {probability.risks.map((risk, i) => (
                      <li key={i} className="text-sm text-gray-300 flex items-start gap-2">
                        <span className="text-red-400">⚠</span>
                        {risk}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// 에어드랍 후보 카드 컴포넌트
function CandidateCard({
  candidate,
  onClick,
}: {
  candidate: AirdropProbability;
  onClick: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className="p-4 rounded-lg bg-crypto-dark/50 border border-crypto-border/50 hover:border-crypto-primary/50 transition-all cursor-pointer"
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <h4 className="font-bold text-white">{candidate.protocol}</h4>
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <span>{candidate.category}</span>
            <span>•</span>
            <span>{candidate.chain}</span>
          </div>
        </div>
        <div className={`px-3 py-1 rounded-lg text-sm font-bold border ${getProbabilityColor(candidate.probabilityLevel)}`}>
          {candidate.probabilityScore}점
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-3">
        <div className="text-center">
          <div className="text-xs text-gray-400">확률</div>
          <div className={`text-sm font-medium ${getProbabilityColor(candidate.probabilityLevel).split(' ')[0]}`}>
            {getProbabilityText(candidate.probabilityLevel)}
          </div>
        </div>
        <div className="text-center">
          <div className="text-xs text-gray-400">예상 가치</div>
          <div className="text-sm font-medium text-green-400">
            ~{formatUsd(candidate.estimatedValue.median)}
          </div>
        </div>
        <div className="text-center">
          <div className="text-xs text-gray-400">TVL</div>
          <div className="text-sm font-medium text-white">
            {candidate.details.tvl ? formatUsd(candidate.details.tvl) : 'N/A'}
          </div>
        </div>
      </div>

      {/* 주요 점수 바 */}
      <div className="space-y-1">
        <div className="flex gap-1">
          <div
            className="h-1 bg-purple-500 rounded"
            style={{ width: `${candidate.factors.fundingScore}%` }}
            title={`펀딩: ${candidate.factors.fundingScore}`}
          />
          <div
            className="h-1 bg-blue-500 rounded"
            style={{ width: `${candidate.factors.tvlScore}%` }}
            title={`TVL: ${candidate.factors.tvlScore}`}
          />
          <div
            className="h-1 bg-green-500 rounded"
            style={{ width: `${candidate.factors.tokenlessScore}%` }}
            title={`토큰 미발행: ${candidate.factors.tokenlessScore}`}
          />
        </div>
        <div className="flex justify-between text-[10px] text-gray-500">
          <span>펀딩</span>
          <span>TVL</span>
          <span>토큰 미발행</span>
        </div>
      </div>

      <div className="flex items-center justify-between mt-3 pt-3 border-t border-crypto-border/50">
        <span className={`text-xs px-2 py-0.5 rounded ${getPriorityColor(candidate.optimalStrategy.priority)}`}>
          {candidate.optimalStrategy.priority === 'HIGH' ? '지금 참여' : '대기'}
        </span>
        <span className="text-xs text-gray-400">{candidate.estimatedTimeline}</span>
      </div>
    </div>
  );
}

// 메인 컴포넌트
export function AirdropScoring() {
  const [selectedProtocol, setSelectedProtocol] = useState<string | null>(null);
  const { data: candidates, isLoading, error } = useTopAirdropCandidates(20);

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <span>🎯</span>
          AI 에어드랍 확률 분석
        </h3>
        <span className="text-xs text-gray-400">DeFiLlama 데이터 기반</span>
      </div>

      <p className="text-sm text-gray-400 mb-4">
        펀딩, TVL, 토큰 상태, 경쟁사 에어드랍 이력 등을 종합 분석하여 에어드랍 확률을 예측합니다.
      </p>

      {isLoading ? (
        <Loading />
      ) : error || !candidates || candidates.length === 0 ? (
        <div className="text-center py-8 text-gray-400">
          분석 데이터를 불러오는 중입니다...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {candidates.map((candidate, index) => (
            <CandidateCard
              key={candidate.slug || index}
              candidate={candidate}
              onClick={() => setSelectedProtocol(candidate.slug)}
            />
          ))}
        </div>
      )}

      {/* 상세 모달 */}
      {selectedProtocol && (
        <DetailModal
          protocol={selectedProtocol}
          onClose={() => setSelectedProtocol(null)}
        />
      )}
    </div>
  );
}
