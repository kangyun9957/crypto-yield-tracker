import { useAIInsights, useMarketAnomalies } from '../../hooks/useDegen';
import { Loading } from '../common/Loading';
import type { AIInsight, MarketAnomaly } from '../../services/api';

function formatTime(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}분 전`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}시간 전`;
  return `${Math.floor(hours / 24)}일 전`;
}

// 인사이트 카테고리 스타일
function getInsightStyle(category: AIInsight['category']) {
  switch (category) {
    case 'OPPORTUNITY': return { icon: '🎯', color: 'text-green-400', bg: 'bg-green-500/10', border: 'border-green-500/30' };
    case 'RISK': return { icon: '⚠️', color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/30' };
    case 'TREND': return { icon: '📈', color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/30' };
    case 'ANOMALY': return { icon: '🔍', color: 'text-purple-400', bg: 'bg-purple-500/10', border: 'border-purple-500/30' };
  }
}

// 이상 징후 타입 스타일
function getAnomalyStyle(type: MarketAnomaly['type']) {
  switch (type) {
    case 'VOLUME_SPIKE': return { icon: '📊', label: '거래량 급증' };
    case 'PRICE_ANOMALY': return { icon: '💹', label: '가격 이상' };
    case 'WHALE_MOVEMENT': return { icon: '🐋', label: '고래 움직임' };
    case 'CORRELATION_BREAK': return { icon: '🔗', label: '상관관계 이탈' };
    case 'LIQUIDITY_SHIFT': return { icon: '💧', label: '유동성 변화' };
  }
}

function getSeverityColor(severity: 'HIGH' | 'MEDIUM' | 'LOW') {
  switch (severity) {
    case 'HIGH': return 'text-red-400 bg-red-500/20';
    case 'MEDIUM': return 'text-yellow-400 bg-yellow-500/20';
    case 'LOW': return 'text-blue-400 bg-blue-500/20';
  }
}

// AI 인사이트 아이템
function InsightItem({ insight }: { insight: AIInsight }) {
  const style = getInsightStyle(insight.category);
  const isExpired = Date.now() > insight.expiresAt;

  if (isExpired) return null;

  return (
    <div className={`p-4 rounded-lg border ${style.bg} ${style.border} ${isExpired ? 'opacity-50' : ''}`}>
      <div className="flex items-start gap-3">
        <span className="text-2xl">{style.icon}</span>
        <div className="flex-1">
          <div className="flex items-center justify-between mb-1">
            <h4 className={`font-semibold ${style.color}`}>{insight.title}</h4>
            <span className="text-xs text-gray-500">{formatTime(insight.timestamp)}</span>
          </div>
          <p className="text-sm text-gray-300 mb-2">{insight.description}</p>

          {/* 관련 코인 */}
          <div className="flex flex-wrap gap-1 mb-2">
            {insight.coins.map((coin, i) => (
              <span key={i} className="text-xs px-2 py-0.5 bg-crypto-border rounded text-gray-300">
                {coin.toUpperCase()}
              </span>
            ))}
          </div>

          {/* 액션 */}
          {insight.action && (
            <div className="flex items-center gap-2 text-sm">
              <span className="text-gray-400">권장:</span>
              <span className="text-white">{insight.action}</span>
            </div>
          )}

          {/* 신뢰도 */}
          <div className="mt-2 flex items-center gap-2">
            <div className="flex-1 h-1 bg-crypto-dark rounded-full overflow-hidden">
              <div
                className={`h-full ${style.bg.replace('/10', '')} opacity-70`}
                style={{ width: `${insight.confidence}%` }}
              />
            </div>
            <span className="text-xs text-gray-500">{insight.confidence}% 신뢰도</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// 이상 징후 아이템
function AnomalyItem({ anomaly }: { anomaly: MarketAnomaly }) {
  const typeStyle = getAnomalyStyle(anomaly.type);
  const severityColor = getSeverityColor(anomaly.severity);

  return (
    <div className="flex items-center gap-3 p-3 rounded-lg bg-crypto-dark/50 hover:bg-crypto-dark/70 transition">
      <span className="text-xl">{typeStyle.icon}</span>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-medium text-white">{anomaly.symbol}</span>
          <span className={`text-xs px-1.5 py-0.5 rounded ${severityColor}`}>
            {anomaly.severity === 'HIGH' ? '높음' : anomaly.severity === 'MEDIUM' ? '보통' : '낮음'}
          </span>
        </div>
        <p className="text-xs text-gray-400 truncate">{anomaly.description}</p>
      </div>
      <span className="text-xs text-gray-500 whitespace-nowrap">{formatTime(anomaly.timestamp)}</span>
    </div>
  );
}

// AI 인사이트 위젯
export function AIInsightsWidget() {
  const { data: insights, isLoading: insightsLoading } = useAIInsights();
  const { data: anomalies, isLoading: anomaliesLoading } = useMarketAnomalies();

  const isLoading = insightsLoading || anomaliesLoading;

  if (isLoading) {
    return (
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">AI 인사이트</h3>
        <Loading />
      </div>
    );
  }

  const validInsights = insights?.filter(i => Date.now() < i.expiresAt) || [];
  const topAnomalies = anomalies?.slice(0, 5) || [];

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <span>🤖</span>
          AI 인사이트
        </h3>
        <span className="text-xs text-gray-400">실시간 분석</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* AI 인사이트 */}
        <div>
          <h4 className="text-sm font-medium text-gray-300 mb-3">투자 인사이트</h4>
          {validInsights.length > 0 ? (
            <div className="space-y-3">
              {validInsights.map((insight) => (
                <InsightItem key={insight.id} insight={insight} />
              ))}
            </div>
          ) : (
            <p className="text-gray-400 text-sm text-center py-6">
              현재 활성 인사이트가 없습니다.
            </p>
          )}
        </div>

        {/* 시장 이상 징후 */}
        <div>
          <h4 className="text-sm font-medium text-gray-300 mb-3">시장 이상 감지</h4>
          {topAnomalies.length > 0 ? (
            <div className="space-y-2">
              {topAnomalies.map((anomaly, i) => (
                <AnomalyItem key={i} anomaly={anomaly} />
              ))}
            </div>
          ) : (
            <p className="text-gray-400 text-sm text-center py-6">
              감지된 이상 징후가 없습니다.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

// 코인 상세 페이지용 패턴 분석 컴포넌트
export function CoinPatternAnalysis({ coinId }: { coinId: string }) {
  const { data: patterns, isLoading, error } = useCoinPatterns(coinId);

  if (isLoading) return <Loading />;
  if (error || !patterns) return null;

  const getBiasStyle = (bias: 'BULLISH' | 'BEARISH' | 'NEUTRAL') => {
    switch (bias) {
      case 'BULLISH': return 'text-green-400 bg-green-500/20';
      case 'BEARISH': return 'text-red-400 bg-red-500/20';
      default: return 'text-gray-400 bg-gray-500/20';
    }
  };

  const getTrendIcon = (trend: 'UP' | 'DOWN' | 'SIDEWAYS') => {
    switch (trend) {
      case 'UP': return '↑';
      case 'DOWN': return '↓';
      default: return '→';
    }
  };

  const getTrendColor = (trend: 'UP' | 'DOWN' | 'SIDEWAYS') => {
    switch (trend) {
      case 'UP': return 'text-green-400';
      case 'DOWN': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  return (
    <div className="card">
      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
        <span>🔮</span>
        AI 패턴 분석
      </h3>

      {/* 종합 바이어스 */}
      <div className="flex items-center justify-between mb-6 p-4 rounded-lg bg-crypto-dark/50">
        <div>
          <span className="text-sm text-gray-400">종합 분석</span>
          <div className={`text-2xl font-bold px-3 py-1 rounded mt-1 ${getBiasStyle(patterns.overallBias)}`}>
            {patterns.overallBias === 'BULLISH' ? '강세' : patterns.overallBias === 'BEARISH' ? '약세' : '중립'}
          </div>
        </div>
        <div className="text-right">
          <span className="text-sm text-gray-400">신뢰도</span>
          <div className="text-2xl font-bold text-white">{patterns.overallConfidence}%</div>
        </div>
      </div>

      {/* 추세 분석 */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="text-center p-3 rounded-lg bg-crypto-dark/50">
          <div className="text-xs text-gray-400 mb-1">단기 (7일)</div>
          <div className={`text-xl font-bold ${getTrendColor(patterns.trend.shortTerm)}`}>
            {getTrendIcon(patterns.trend.shortTerm)}
          </div>
        </div>
        <div className="text-center p-3 rounded-lg bg-crypto-dark/50">
          <div className="text-xs text-gray-400 mb-1">중기 (30일)</div>
          <div className={`text-xl font-bold ${getTrendColor(patterns.trend.mediumTerm)}`}>
            {getTrendIcon(patterns.trend.mediumTerm)}
          </div>
        </div>
        <div className="text-center p-3 rounded-lg bg-crypto-dark/50">
          <div className="text-xs text-gray-400 mb-1">장기 (90일)</div>
          <div className={`text-xl font-bold ${getTrendColor(patterns.trend.longTerm)}`}>
            {getTrendIcon(patterns.trend.longTerm)}
          </div>
        </div>
      </div>

      {/* 감지된 패턴 */}
      {patterns.patterns.length > 0 && (
        <div className="mb-6">
          <h4 className="text-sm font-medium text-gray-300 mb-3">감지된 패턴</h4>
          <div className="space-y-2">
            {patterns.patterns.map((pattern, i) => (
              <div
                key={i}
                className={`p-3 rounded-lg border ${
                  pattern.type === 'BULLISH'
                    ? 'bg-green-500/10 border-green-500/30'
                    : pattern.type === 'BEARISH'
                    ? 'bg-red-500/10 border-red-500/30'
                    : 'bg-gray-500/10 border-gray-500/30'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className={`font-medium ${
                    pattern.type === 'BULLISH' ? 'text-green-400' :
                    pattern.type === 'BEARISH' ? 'text-red-400' : 'text-gray-400'
                  }`}>
                    {pattern.name}
                  </span>
                  <span className="text-xs text-gray-500">{pattern.timeframe}</span>
                </div>
                <p className="text-sm text-gray-400 mb-2">{pattern.description}</p>
                <div className="flex items-center gap-4 text-xs">
                  <span className="text-gray-400">신뢰도: {pattern.confidence}%</span>
                  {pattern.targetPrice && (
                    <span className="text-green-400">목표가: ${pattern.targetPrice.toLocaleString()}</span>
                  )}
                  {pattern.stopLoss && (
                    <span className="text-red-400">손절가: ${pattern.stopLoss.toLocaleString()}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 지지/저항 */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div>
          <h4 className="text-sm font-medium text-gray-300 mb-2">지지선</h4>
          <div className="space-y-1">
            {patterns.supportLevels.map((level, i) => (
              <div key={i} className="text-sm text-green-400 font-mono">
                ${level.toLocaleString(undefined, { maximumFractionDigits: 2 })}
              </div>
            ))}
          </div>
        </div>
        <div>
          <h4 className="text-sm font-medium text-gray-300 mb-2">저항선</h4>
          <div className="space-y-1">
            {patterns.resistanceLevels.map((level, i) => (
              <div key={i} className="text-sm text-red-400 font-mono">
                ${level.toLocaleString(undefined, { maximumFractionDigits: 2 })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* AI 예측 */}
      <div className="p-4 rounded-lg bg-purple-500/10 border border-purple-500/30">
        <h4 className="text-sm font-medium text-purple-400 mb-2">AI 예측</h4>
        <div className="grid grid-cols-2 gap-4 mb-3">
          <div>
            <span className="text-xs text-gray-400">7일 목표가</span>
            <div className="text-lg font-bold text-white">
              ${patterns.prediction.priceTarget7d.toLocaleString(undefined, { maximumFractionDigits: 2 })}
            </div>
          </div>
          <div>
            <span className="text-xs text-gray-400">30일 목표가</span>
            <div className="text-lg font-bold text-white">
              ${patterns.prediction.priceTarget30d.toLocaleString(undefined, { maximumFractionDigits: 2 })}
            </div>
          </div>
        </div>
        <p className="text-sm text-gray-300">{patterns.prediction.reasoning}</p>
        <div className="mt-2 text-xs text-gray-500">
          예측 확률: {patterns.prediction.probability}%
        </div>
      </div>
    </div>
  );
}

// 필요한 훅 import
import { useCoinPatterns } from '../../hooks/useDegen';
