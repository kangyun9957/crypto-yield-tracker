import { AllScores, RawData, Outlook, Bias, Grade } from '../../types/research';

/**
 * Generate Insights (Strengths)
 */
export function generateInsights(scores: AllScores, rawData: RawData): string[] {
  const insights: string[] = [];

  // Strong momentum
  if (rawData.priceChange30d > 30) {
    insights.push(`30일간 ${rawData.priceChange30d.toFixed(1)}% 상승, 강한 상승 모멘텀 유지`);
  } else if (rawData.priceChange30d > 10) {
    insights.push(`30일간 ${rawData.priceChange30d.toFixed(1)}% 상승세 유지`);
  }

  // Near ATH
  const athRatio = rawData.price / rawData.ath;
  if (athRatio > 0.9) {
    insights.push(`ATH 대비 ${(athRatio * 100).toFixed(0)}% 수준, 신고점 도전 가능`);
  } else if (athRatio > 0.7) {
    insights.push(`ATH 대비 ${(athRatio * 100).toFixed(0)}%, 강세 구간 진입`);
  }

  // High circulating ratio
  if (scores.tokenomics.circulatingRatio >= 6) {
    const ratio = (rawData.circulatingSupply / (rawData.maxSupply || rawData.totalSupply)) * 100;
    insights.push(`${ratio.toFixed(0)}% 유통 비율, 인플레이션 압력 낮음`);
  }

  // Good FDV ratio
  if (scores.tokenomics.fdvRatio >= 5) {
    const fdvRatio = (rawData.marketCap / rawData.fdv) * 100;
    insights.push(`MC/FDV ${fdvRatio.toFixed(0)}%, 토큰 희석 리스크 낮음`);
  }

  // Large market cap
  if (scores.tokenomics.marketCap >= 6) {
    const mcInBillions = rawData.marketCap / 1e9;
    insights.push(`시가총액 $${mcInBillions.toFixed(1)}B, 대형 자산`);
  }

  // Strong TVL (for DeFi)
  if (scores.onChain.tvl >= 5) {
    insights.push('TVL 대비 시총 저평가 구간');
  }

  // Active development
  if (scores.fundamentals.devActivity >= 4) {
    insights.push('활발한 개발 활동, 지속적인 프로젝트 발전');
  }

  // Strong community
  if (scores.fundamentals.community >= 4) {
    insights.push('대규모 커뮤니티 보유, 높은 관심도');
  }

  // Established project
  if (scores.fundamentals.projectAge >= 4) {
    insights.push('3년 이상 운영, 검증된 프로젝트');
  }

  // Good exchange listing
  if (scores.fundamentals.exchangeListing >= 4) {
    insights.push('주요 거래소 다수 상장, 높은 접근성');
  }

  // High volume
  if (scores.technicalAnalysis.volumeTrend >= 7) {
    const turnover = (rawData.volume24h / rawData.marketCap) * 100;
    insights.push(`24h 거래량 비율 ${turnover.toFixed(1)}%, 높은 유동성`);
  }

  return insights.slice(0, 5);
}

/**
 * Generate Risks
 */
export function generateRisks(scores: AllScores, rawData: RawData): string[] {
  const risks: string[] = [];

  // Far from ATH
  const athRatio = rawData.price / rawData.ath;
  if (athRatio < 0.2) {
    risks.push(`ATH 대비 ${((1 - athRatio) * 100).toFixed(0)}% 하락, 회복에 상당 시간 필요`);
  } else if (athRatio < 0.4) {
    risks.push(`ATH 대비 ${((1 - athRatio) * 100).toFixed(0)}% 하락 상태`);
  }

  // Low FDV ratio (high dilution risk)
  if (scores.tokenomics.fdvRatio < 3) {
    const fdvRatio = (rawData.marketCap / rawData.fdv) * 100;
    risks.push(`MC/FDV ${fdvRatio.toFixed(0)}%, 향후 토큰 언락 압력 존재`);
  }

  // Low circulating ratio
  if (scores.tokenomics.circulatingRatio < 4) {
    const ratio = (rawData.circulatingSupply / (rawData.maxSupply || rawData.totalSupply)) * 100;
    risks.push(`유통 비율 ${ratio.toFixed(0)}%, 미래 인플레이션 리스크`);
  }

  // Small market cap
  if (scores.tokenomics.marketCap < 3) {
    const mcInMillions = rawData.marketCap / 1e6;
    risks.push(`시가총액 $${mcInMillions.toFixed(0)}M, 높은 변동성 예상`);
  }

  // Low volume
  if (scores.technicalAnalysis.volumeTrend < 4) {
    const turnover = (rawData.volume24h / rawData.marketCap) * 100;
    risks.push(`24h 거래량 비율 ${turnover.toFixed(2)}%, 유동성 부족`);
  }

  // Negative momentum
  if (rawData.priceChange30d < -20) {
    risks.push(`30일간 ${rawData.priceChange30d.toFixed(1)}% 하락, 약세 모멘텀`);
  }

  // New project
  if (scores.fundamentals.projectAge < 2) {
    risks.push('런칭 1년 미만, 장기 검증 부족');
  }

  // Low dev activity
  if (scores.fundamentals.devActivity < 2) {
    risks.push('개발 활동 저조, 프로젝트 발전 우려');
  }

  // High concentration
  if (scores.tokenomics.concentration < 3) {
    risks.push('토큰 보유 집중도 높음, 대량 매도 리스크');
  }

  // Limited exchange listing
  if (scores.fundamentals.exchangeListing < 2) {
    risks.push('상장 거래소 제한적, 접근성 낮음');
  }

  return risks.slice(0, 5);
}

/**
 * Generate Outlook (Short/Mid/Long term)
 */
export function generateOutlook(scores: AllScores, rawData: RawData): Outlook {
  // Short term (1-4 weeks): TA heavy
  const shortTermScore =
    (scores.technicalAnalysis.total / 30) * 0.6 +
    (scores.onChain.total / 20) * 0.4;

  // Mid term (1-6 months): Balanced
  const midTermScore =
    (scores.technicalAnalysis.total / 30) * 0.25 +
    (scores.tokenomics.total / 30) * 0.30 +
    (scores.onChain.total / 20) * 0.20 +
    (scores.fundamentals.total / 20) * 0.25;

  // Long term (6+ months): Fundamentals heavy
  const longTermScore =
    (scores.tokenomics.total / 30) * 0.30 +
    (scores.fundamentals.total / 20) * 0.45 +
    (scores.onChain.total / 20) * 0.25;

  const getBias = (score: number): Bias => {
    if (score >= 0.6) return 'bullish';
    if (score >= 0.4) return 'neutral';
    return 'bearish';
  };

  return {
    shortTerm: {
      bias: getBias(shortTermScore),
      summary: generateShortTermSummary(scores, rawData, shortTermScore),
    },
    midTerm: {
      bias: getBias(midTermScore),
      summary: generateMidTermSummary(scores, rawData, midTermScore),
    },
    longTerm: {
      bias: getBias(longTermScore),
      summary: generateLongTermSummary(scores, rawData, longTermScore),
    },
  };
}

function generateShortTermSummary(scores: AllScores, rawData: RawData, score: number): string {
  const bias = score >= 0.6 ? '강세' : score >= 0.4 ? '중립' : '약세';
  const momentum = rawData.priceChange7d > 0 ? '상승' : '하락';

  if (score >= 0.6) {
    return `단기 ${bias} 전망. 7일 ${rawData.priceChange7d.toFixed(1)}% ${momentum} 모멘텀과 거래량 증가 추세.`;
  } else if (score >= 0.4) {
    return `단기 ${bias} 전망. 명확한 방향성 부재, 주요 지지/저항 구간 관찰 필요.`;
  } else {
    return `단기 ${bias} 전망. 하락 모멘텀 지속, 추가 조정 가능성.`;
  }
}

function generateMidTermSummary(scores: AllScores, rawData: RawData, score: number): string {
  const bias = score >= 0.6 ? '강세' : score >= 0.4 ? '중립' : '약세';

  if (score >= 0.6) {
    return `중기 ${bias} 전망. 견고한 토크노믹스와 온체인 활동 기반 성장 기대.`;
  } else if (score >= 0.4) {
    return `중기 ${bias} 전망. 시장 전체 흐름에 따른 등락 예상, 개별 모멘텀 제한적.`;
  } else {
    return `중기 ${bias} 전망. 토크노믹스 또는 펀더멘탈 개선 필요.`;
  }
}

function generateLongTermSummary(scores: AllScores, rawData: RawData, score: number): string {
  const bias = score >= 0.6 ? '강세' : score >= 0.4 ? '중립' : '약세';

  if (score >= 0.6) {
    return `장기 ${bias} 전망. 활발한 개발과 커뮤니티, 지속적인 생태계 확장 기대.`;
  } else if (score >= 0.4) {
    return `장기 ${bias} 전망. 기술적 차별화와 유즈케이스 확대 여부가 핵심.`;
  } else {
    return `장기 ${bias} 전망. 경쟁 프로젝트 대비 차별화 전략 필요.`;
  }
}

/**
 * Generate Key Price Drivers
 */
export function generateKeyPriceDrivers(scores: AllScores, rawData: RawData): string[] {
  const drivers: string[] = [];

  // Always include market-wide factors
  drivers.push('비트코인 및 전체 암호화폐 시장 방향성');

  // Low circulating = unlock events matter
  if (scores.tokenomics.circulatingRatio < 5) {
    drivers.push('토큰 언락 일정 및 베스팅 스케줄');
  }

  // FDV vs MC
  if (scores.tokenomics.fdvRatio < 4) {
    drivers.push('향후 토큰 발행량 및 인플레이션율');
  }

  // High TVL sensitivity
  if (scores.onChain.tvl >= 4) {
    drivers.push('프로토콜 TVL 변화 및 유동성 유입');
  }

  // Development-driven
  if (scores.fundamentals.devActivity >= 3) {
    drivers.push('로드맵 이정표 달성 및 기술 업데이트');
  }

  // Exchange listings potential
  if (scores.fundamentals.exchangeListing < 4) {
    drivers.push('신규 거래소 상장 및 유동성 확대');
  }

  // Near ATH = breakout potential
  const athRatio = rawData.price / rawData.ath;
  if (athRatio > 0.7) {
    drivers.push('ATH 돌파 여부 및 신고점 형성');
  }

  // Far from ATH = recovery catalyst
  if (athRatio < 0.3) {
    drivers.push('시장 회복 사이클 및 투자 심리 개선');
  }

  return drivers.slice(0, 3);
}

/**
 * Get Grade from total score
 */
export function getGrade(totalScore: number): Grade {
  if (totalScore >= 90) return 'A+';
  if (totalScore >= 80) return 'A';
  if (totalScore >= 70) return 'B+';
  if (totalScore >= 60) return 'B';
  if (totalScore >= 50) return 'C+';
  if (totalScore >= 40) return 'C';
  if (totalScore >= 30) return 'D';
  return 'F';
}

