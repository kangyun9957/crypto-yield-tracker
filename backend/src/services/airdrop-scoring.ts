import axios from 'axios';
import NodeCache from 'node-cache';

const cache = new NodeCache({ stdTTL: 600 }); // 10분 캐시

// ============ 인터페이스 ============

export interface AirdropProbability {
  protocol: string;
  slug: string;
  category: string;
  chain: string;

  // 확률 점수
  probabilityScore: number; // 0-100
  probabilityLevel: 'VERY_HIGH' | 'HIGH' | 'MEDIUM' | 'LOW' | 'VERY_LOW';
  confidence: 'HIGH' | 'MEDIUM' | 'LOW';

  // 분석 요소
  factors: {
    fundingScore: number;      // 펀딩 규모 점수
    tvlScore: number;          // TVL 점수
    userGrowthScore: number;   // 사용자 성장 점수
    competitorScore: number;   // 경쟁사 에어드랍 이력 점수
    teamScore: number;         // 팀 배경 점수
    communityScore: number;    // 커뮤니티 규모 점수
    tokenlessScore: number;    // 토큰 미발행 점수
    activityScore: number;     // 프로토콜 활성도 점수
  };

  // 상세 정보
  details: {
    fundingAmount?: number;
    fundingRound?: string;
    investors?: string[];
    tvl?: number;
    tvlChange30d?: number;
    launchDate?: string;
    hasToken: boolean;
    competitors: string[];
  };

  // 예상 가치
  estimatedValue: {
    min: number;
    max: number;
    median: number;
    basis: string; // 추정 근거
  };

  // 최적 참여 전략
  optimalStrategy: {
    priority: 'HIGH' | 'MEDIUM' | 'LOW';
    actions: string[];
    estimatedCost: string;
    timeRequired: string;
  };

  // 리스크
  risks: string[];

  // 예상 시점
  estimatedTimeline: string;

  lastUpdated: string;
}

// 알려진 VC/투자사 목록
const TOP_VCS = [
  'a16z', 'Andreessen Horowitz', 'Paradigm', 'Sequoia', 'Coinbase Ventures',
  'Binance Labs', 'Polychain', 'Pantera', 'Framework Ventures', 'Multicoin',
  'Electric Capital', 'Dragonfly', 'Jump Crypto', 'Alameda', 'Three Arrows',
];

// 경쟁사 에어드랍 히스토리
const AIRDROP_HISTORY: Record<string, { category: string; avgValue: number }> = {
  'uniswap': { category: 'DEX', avgValue: 5000 },
  'dydx': { category: 'DEX', avgValue: 10000 },
  '1inch': { category: 'DEX', avgValue: 2000 },
  'ens': { category: 'Infrastructure', avgValue: 8000 },
  'optimism': { category: 'L2', avgValue: 3000 },
  'arbitrum': { category: 'L2', avgValue: 2500 },
  'blur': { category: 'NFT', avgValue: 4000 },
  'looksrare': { category: 'NFT', avgValue: 1500 },
  'apecoin': { category: 'NFT', avgValue: 15000 },
  'jito': { category: 'Staking', avgValue: 5000 },
  'jupiter': { category: 'DEX', avgValue: 2000 },
};

// ============ 점수 계산 함수들 ============

// 펀딩 점수 계산
function calculateFundingScore(fundingAmount?: number, investors?: string[]): number {
  let score = 0;

  // 펀딩 금액 기반
  if (fundingAmount) {
    if (fundingAmount >= 100000000) score += 40; // $100M+
    else if (fundingAmount >= 50000000) score += 35;
    else if (fundingAmount >= 20000000) score += 30;
    else if (fundingAmount >= 10000000) score += 25;
    else if (fundingAmount >= 5000000) score += 20;
    else score += 10;
  }

  // 투자자 품질 기반
  if (investors) {
    const topVcCount = investors.filter(inv =>
      TOP_VCS.some(vc => inv.toLowerCase().includes(vc.toLowerCase()))
    ).length;
    score += Math.min(topVcCount * 10, 30);
  }

  return Math.min(score, 100);
}

// TVL 점수 계산
function calculateTvlScore(tvl?: number, tvlChange30d?: number): number {
  let score = 0;

  if (tvl) {
    if (tvl >= 1000000000) score += 50; // $1B+
    else if (tvl >= 500000000) score += 45;
    else if (tvl >= 100000000) score += 40;
    else if (tvl >= 50000000) score += 35;
    else if (tvl >= 10000000) score += 25;
    else if (tvl >= 1000000) score += 15;
    else score += 5;
  }

  // TVL 성장률 가산
  if (tvlChange30d && tvlChange30d > 0) {
    score += Math.min(tvlChange30d / 2, 20);
  }

  return Math.min(score, 100);
}

// 경쟁사 에어드랍 점수 계산
function calculateCompetitorScore(category: string): number {
  const categoryDrops = Object.values(AIRDROP_HISTORY).filter(
    h => h.category.toLowerCase() === category.toLowerCase()
  );

  if (categoryDrops.length >= 3) return 80;
  if (categoryDrops.length >= 2) return 60;
  if (categoryDrops.length >= 1) return 40;
  return 20;
}

// 토큰 미발행 점수
function calculateTokenlessScore(hasToken: boolean, tvl?: number): number {
  if (hasToken) return 0;

  // 토큰 없고 TVL 높으면 에어드랍 가능성 높음
  if (tvl && tvl >= 100000000) return 100;
  if (tvl && tvl >= 50000000) return 80;
  if (tvl && tvl >= 10000000) return 60;
  return 40;
}

// 예상 에어드랍 가치 계산
function estimateAirdropValue(
  category: string,
  tvl?: number,
  fundingAmount?: number
): { min: number; max: number; median: number; basis: string } {
  // 카테고리별 평균 가치
  const categoryAvg = Object.values(AIRDROP_HISTORY)
    .filter(h => h.category.toLowerCase() === category.toLowerCase())
    .map(h => h.avgValue);

  const avgValue = categoryAvg.length > 0
    ? categoryAvg.reduce((a, b) => a + b, 0) / categoryAvg.length
    : 2000;

  // TVL/펀딩 기반 조정
  let multiplier = 1;
  if (tvl && tvl >= 500000000) multiplier = 1.5;
  else if (tvl && tvl >= 100000000) multiplier = 1.2;

  if (fundingAmount && fundingAmount >= 50000000) multiplier *= 1.3;

  const median = Math.round(avgValue * multiplier);
  const min = Math.round(median * 0.3);
  const max = Math.round(median * 2.5);

  return {
    min,
    max,
    median,
    basis: `${category} 카테고리 평균 에어드랍 가치 및 프로토콜 규모 기반 추정`,
  };
}

// 최적 전략 생성
function generateOptimalStrategy(
  category: string,
  chain: string,
  tvl?: number
): AirdropProbability['optimalStrategy'] {
  const actions: string[] = [];
  let priority: 'HIGH' | 'MEDIUM' | 'LOW' = 'MEDIUM';
  let estimatedCost = '$10-50';
  let timeRequired = '1-2주';

  // 카테고리별 전략
  switch (category.toLowerCase()) {
    case 'dex':
    case 'exchange':
      actions.push('최소 10회 이상 스왑 수행');
      actions.push('다양한 토큰 페어 거래');
      actions.push('유동성 공급 (가능시)');
      estimatedCost = '$50-200';
      break;
    case 'bridge':
      actions.push('여러 체인 간 브릿지 사용');
      actions.push('다양한 토큰 브릿지');
      actions.push('최소 5-10회 이상 브릿지');
      estimatedCost = '$100-500';
      break;
    case 'lending':
      actions.push('예치 및 대출 경험');
      actions.push('다양한 자산으로 포지션 유지');
      actions.push('장기간 활성 사용자 유지');
      estimatedCost = '$100-500';
      timeRequired = '1-3개월';
      break;
    case 'l2':
    case 'layer2':
      actions.push('메인넷 브릿지 및 활성 사용');
      actions.push('다양한 dApp 사용');
      actions.push('NFT 민팅/거래');
      actions.push('테스트넷 참여');
      estimatedCost = '$50-200';
      timeRequired = '1-2개월';
      break;
    default:
      actions.push('프로토콜 적극 사용');
      actions.push('다양한 기능 체험');
      actions.push('커뮤니티 참여');
  }

  // TVL 높으면 우선순위 상승
  if (tvl && tvl >= 100000000) {
    priority = 'HIGH';
    actions.unshift('조기 참여 권장 (경쟁 치열 예상)');
  }

  return {
    priority,
    actions,
    estimatedCost,
    timeRequired,
  };
}

// ============ 메인 스코어링 함수 ============

export async function calculateAirdropProbability(
  protocol: string,
  protocolData?: any
): Promise<AirdropProbability> {
  const cacheKey = `airdrop_prob_${protocol.toLowerCase()}`;
  const cached = cache.get<AirdropProbability>(cacheKey);
  if (cached) return cached;

  // 프로토콜 데이터 가져오기
  let data = protocolData;
  if (!data) {
    try {
      const response = await axios.get(
        `https://api.llama.fi/protocol/${protocol}`,
        { timeout: 10000 }
      );
      data = response.data;
    } catch {
      // 기본 데이터 사용
      data = { name: protocol, category: 'Unknown' };
    }
  }

  const tvl = data.tvl || data.currentChainTvls?.total;
  const tvlChange30d = data.change_1m;
  const category = data.category || 'Unknown';
  const chain = data.chain || data.chains?.[0] || 'Multi';
  const hasToken = !!data.symbol;

  // 펀딩 정보 (raises에서 추출)
  let fundingAmount = 0;
  let fundingRound = '';
  let investors: string[] = [];

  if (data.raises && data.raises.length > 0) {
    for (const raise of data.raises) {
      fundingAmount += raise.amount || 0;
      if (raise.round) fundingRound = raise.round;
      if (raise.leadInvestors) investors.push(...raise.leadInvestors);
      if (raise.otherInvestors) investors.push(...raise.otherInvestors);
    }
  }

  // 점수 계산
  const fundingScore = calculateFundingScore(fundingAmount, investors);
  const tvlScore = calculateTvlScore(tvl, tvlChange30d);
  const competitorScore = calculateCompetitorScore(category);
  const tokenlessScore = calculateTokenlessScore(hasToken, tvl);

  // 기타 점수 (휴리스틱)
  const userGrowthScore = tvlChange30d && tvlChange30d > 50 ? 80 : tvlChange30d && tvlChange30d > 20 ? 60 : 40;
  const teamScore = investors.length > 3 ? 70 : investors.length > 0 ? 50 : 30;
  const communityScore = 50; // 소셜 데이터 필요
  const activityScore = tvl && tvl > 10000000 ? 70 : 50;

  // 종합 점수 계산 (가중 평균)
  const probabilityScore = Math.round(
    (fundingScore * 0.2) +
    (tvlScore * 0.2) +
    (tokenlessScore * 0.25) +
    (competitorScore * 0.15) +
    (userGrowthScore * 0.1) +
    (teamScore * 0.1)
  );

  // 확률 레벨 결정
  let probabilityLevel: AirdropProbability['probabilityLevel'];
  if (probabilityScore >= 80) probabilityLevel = 'VERY_HIGH';
  else if (probabilityScore >= 60) probabilityLevel = 'HIGH';
  else if (probabilityScore >= 40) probabilityLevel = 'MEDIUM';
  else if (probabilityScore >= 20) probabilityLevel = 'LOW';
  else probabilityLevel = 'VERY_LOW';

  // 신뢰도 결정
  let confidence: 'HIGH' | 'MEDIUM' | 'LOW' = 'MEDIUM';
  if (fundingAmount > 10000000 && tvl && tvl > 50000000) confidence = 'HIGH';
  else if (!fundingAmount && (!tvl || tvl < 1000000)) confidence = 'LOW';

  // 예상 가치
  const estimatedValue = estimateAirdropValue(category, tvl, fundingAmount);

  // 최적 전략
  const optimalStrategy = generateOptimalStrategy(category, chain, tvl);

  // 리스크 분석
  const risks: string[] = [];
  if (hasToken) risks.push('이미 토큰 보유 - 추가 에어드랍 가능성 낮음');
  if (!fundingAmount) risks.push('펀딩 정보 없음 - 불확실성 높음');
  if (tvl && tvl < 1000000) risks.push('낮은 TVL - 프로젝트 초기 단계 또는 관심 저조');
  if (category === 'Unknown') risks.push('카테고리 불명확 - 에어드랍 패턴 예측 어려움');

  // 예상 시점
  let estimatedTimeline = '6개월 이내';
  if (hasToken) estimatedTimeline = '해당 없음';
  else if (tvl && tvl >= 500000000) estimatedTimeline = '3개월 이내';
  else if (fundingRound?.toLowerCase().includes('series b')) estimatedTimeline = '3-6개월';

  // 경쟁사 목록
  const competitors = Object.entries(AIRDROP_HISTORY)
    .filter(([_, v]) => v.category.toLowerCase() === category.toLowerCase())
    .map(([name]) => name);

  const result: AirdropProbability = {
    protocol: data.name || protocol,
    slug: protocol.toLowerCase(),
    category,
    chain,
    probabilityScore,
    probabilityLevel,
    confidence,
    factors: {
      fundingScore,
      tvlScore,
      userGrowthScore,
      competitorScore,
      teamScore,
      communityScore,
      tokenlessScore,
      activityScore,
    },
    details: {
      fundingAmount: fundingAmount || undefined,
      fundingRound: fundingRound || undefined,
      investors: investors.length > 0 ? investors : undefined,
      tvl,
      tvlChange30d,
      hasToken,
      competitors,
    },
    estimatedValue,
    optimalStrategy,
    risks,
    estimatedTimeline,
    lastUpdated: new Date().toISOString(),
  };

  cache.set(cacheKey, result);
  return result;
}

// 여러 프로토콜 스코어링
export async function getTopAirdropCandidates(limit: number = 20): Promise<AirdropProbability[]> {
  const cacheKey = `top_airdrop_candidates_${limit}`;
  const cached = cache.get<AirdropProbability[]>(cacheKey);
  if (cached) return cached;

  try {
    // 토큰 없는 프로토콜 가져오기
    const response = await axios.get('https://api.llama.fi/protocols', { timeout: 15000 });
    const protocols = response.data
      .filter((p: any) => !p.symbol && p.tvl > 1000000)
      .sort((a: any, b: any) => (b.tvl || 0) - (a.tvl || 0))
      .slice(0, limit * 2);

    const results: AirdropProbability[] = [];

    for (const protocol of protocols) {
      try {
        const prob = await calculateAirdropProbability(protocol.slug, protocol);
        if (prob.probabilityScore >= 30) { // 최소 점수 이상만
          results.push(prob);
        }
      } catch {
        continue;
      }

      if (results.length >= limit) break;
    }

    // 점수순 정렬
    results.sort((a, b) => b.probabilityScore - a.probabilityScore);

    cache.set(cacheKey, results.slice(0, limit));
    return results.slice(0, limit);
  } catch (error) {
    console.error('Failed to get top airdrop candidates:', error);
    return [];
  }
}
