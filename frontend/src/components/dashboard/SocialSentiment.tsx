import { useTrendingSocialCoins, useSocialFearGreed } from '../../hooks/useDegen';
import { Loading } from '../common/Loading';
import { LineChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

// Fear & Greed 게이지
function FearGreedGauge({ value }: { value: number; classification?: string }) {
  const getColor = () => {
    if (value >= 80) return '#ef4444'; // Extreme Greed - Red
    if (value >= 60) return '#f97316'; // Greed - Orange
    if (value >= 40) return '#eab308'; // Neutral - Yellow
    if (value >= 20) return '#22c55e'; // Fear - Green
    return '#16a34a'; // Extreme Fear - Dark Green
  };

  const getLabel = () => {
    if (value >= 80) return '극단적 탐욕';
    if (value >= 60) return '탐욕';
    if (value >= 40) return '중립';
    if (value >= 20) return '공포';
    return '극단적 공포';
  };

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-32 h-16 overflow-hidden">
        {/* 게이지 배경 */}
        <div
          className="absolute bottom-0 left-0 w-full h-full rounded-t-full"
          style={{
            background: 'conic-gradient(from 180deg at 50% 100%, #16a34a 0deg, #22c55e 36deg, #eab308 72deg, #f97316 108deg, #ef4444 144deg, transparent 144deg)',
          }}
        />
        {/* 게이지 중앙 마스크 */}
        <div className="absolute bottom-0 left-1/2 w-24 h-12 bg-crypto-card rounded-t-full -translate-x-1/2" />
        {/* 바늘 */}
        <div
          className="absolute bottom-0 left-1/2 w-0.5 h-12 bg-white origin-bottom transition-transform duration-500"
          style={{ transform: `translateX(-50%) rotate(${(value / 100) * 180 - 90}deg)` }}
        />
        {/* 중앙 점 */}
        <div className="absolute bottom-0 left-1/2 w-3 h-3 bg-white rounded-full -translate-x-1/2 translate-y-1/2" />
      </div>
      <div className="mt-2 text-center">
        <div className="text-2xl font-bold" style={{ color: getColor() }}>
          {value}
        </div>
        <div className="text-sm text-gray-400">{getLabel()}</div>
      </div>
    </div>
  );
}

// 센티먼트 점수 바
function SentimentBar({ score, label }: { score: number; label: string }) {
  const getColor = () => {
    if (score >= 60) return 'bg-green-500';
    if (score >= 40) return 'bg-yellow-500';
    if (score >= 20) return 'bg-orange-500';
    return 'bg-red-500';
  };

  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="text-gray-400">{label}</span>
        <span className="text-white">{score}</span>
      </div>
      <div className="h-1.5 bg-crypto-dark rounded-full overflow-hidden">
        <div
          className={`h-full ${getColor()} transition-all`}
          style={{ width: `${score}%` }}
        />
      </div>
    </div>
  );
}

// 트렌딩 코인 아이템
function TrendingCoinItem({
  coin,
}: {
  coin: {
    name: string;
    symbol: string;
    rank: number;
    mentionCount24h: number;
    mentionChange24h: number;
    sentimentScore: number;
    priceChange24h: number;
    correlationSignal: string;
  };
}) {
  const getSentimentColor = (score: number) => {
    if (score >= 50) return 'text-green-400';
    if (score >= 0) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getSignalColor = (signal: string) => {
    switch (signal) {
      case 'BULLISH': return 'bg-green-500/20 text-green-400';
      case 'BEARISH': return 'bg-red-500/20 text-red-400';
      default: return 'bg-gray-500/20 text-gray-400';
    }
  };

  const getSignalText = (signal: string) => {
    switch (signal) {
      case 'BULLISH': return '상승';
      case 'BEARISH': return '하락';
      default: return '중립';
    }
  };

  return (
    <div className="flex items-center justify-between p-2 rounded-lg bg-crypto-dark/30 hover:bg-crypto-dark/50 transition">
      <div className="flex items-center gap-3">
        <span className="w-5 text-center text-xs text-gray-500 font-mono">#{coin.rank}</span>
        <div>
          <div className="font-medium text-white text-sm">{coin.name}</div>
          <div className="text-xs text-gray-400">{coin.symbol.toUpperCase()}</div>
        </div>
      </div>
      <div className="flex items-center gap-4">
        <div className="text-right">
          <div className={`text-sm font-medium ${getSentimentColor(coin.sentimentScore)}`}>
            {coin.sentimentScore > 0 ? '+' : ''}{coin.sentimentScore}
          </div>
          <div className="text-xs text-gray-500">
            {coin.mentionCount24h.toLocaleString()} 멘션
          </div>
        </div>
        <span className={`text-xs px-2 py-0.5 rounded ${getSignalColor(coin.correlationSignal)}`}>
          {getSignalText(coin.correlationSignal)}
        </span>
      </div>
    </div>
  );
}

export function SocialSentimentWidget() {
  const { data: fearGreed, isLoading: fgLoading } = useSocialFearGreed();
  const { data: trending, isLoading: trendingLoading } = useTrendingSocialCoins();

  const isLoading = fgLoading || trendingLoading;

  if (isLoading) {
    return (
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">소셜 센티먼트</h3>
        <Loading />
      </div>
    );
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <span>📊</span>
          소셜 센티먼트
        </h3>
        <span className="text-xs text-gray-400">실시간 분석</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Fear & Greed 섹션 */}
        <div className="space-y-4">
          {fearGreed && (
            <>
              <div className="flex justify-center">
                <FearGreedGauge value={fearGreed.value} classification={fearGreed.classification} />
              </div>

              {/* 히스토리 차트 */}
              {fearGreed.history.length > 0 && (
                <div className="h-20">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={fearGreed.history}>
                      <XAxis
                        dataKey="timestamp"
                        hide
                      />
                      <YAxis domain={[0, 100]} hide />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#1a1b23',
                          border: '1px solid #2a2b35',
                          borderRadius: '8px',
                        }}
                        formatter={(value: number) => [value, 'Fear & Greed']}
                        labelFormatter={(ts: number) => new Date(ts).toLocaleDateString('ko-KR')}
                      />
                      <Line
                        type="monotone"
                        dataKey="value"
                        stroke="#8b5cf6"
                        strokeWidth={2}
                        dot={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}

              {/* 구성 요소 */}
              <div className="space-y-2">
                <SentimentBar score={fearGreed.components.socialSentiment} label="소셜 감성" />
                <SentimentBar score={fearGreed.components.tradingVolume} label="거래량" />
                <SentimentBar score={fearGreed.components.marketMomentum} label="시장 모멘텀" />
                <SentimentBar score={100 - fearGreed.components.priceVolatility} label="가격 안정성" />
              </div>

              <div className="flex items-center justify-center gap-2 text-sm">
                <span className="text-gray-400">24h 변화:</span>
                <span className={fearGreed.change24h >= 0 ? 'text-green-400' : 'text-red-400'}>
                  {fearGreed.change24h >= 0 ? '+' : ''}{fearGreed.change24h}
                </span>
              </div>
            </>
          )}
        </div>

        {/* 트렌딩 코인 섹션 */}
        <div>
          <h4 className="text-sm font-medium text-gray-300 mb-3">소셜 트렌딩 코인</h4>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {trending && trending.length > 0 ? (
              trending.map((coin, index) => (
                <TrendingCoinItem key={coin.coinId || index} coin={coin} />
              ))
            ) : (
              <p className="text-gray-400 text-sm text-center py-4">
                트렌딩 데이터를 불러오는 중...
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// 코인 상세 페이지용 센티먼트 컴포넌트
export function CoinSentimentDetail({ coinId }: { coinId: string }) {
  const { data: sentiment, isLoading, error } = useCoinSentiment(coinId);

  if (isLoading) return <Loading />;
  if (error || !sentiment) return null;

  const getSentimentLevelColor = (level: string) => {
    switch (level) {
      case 'VERY_BULLISH': return 'text-green-400 bg-green-500/20';
      case 'BULLISH': return 'text-emerald-400 bg-emerald-500/20';
      case 'NEUTRAL': return 'text-yellow-400 bg-yellow-500/20';
      case 'BEARISH': return 'text-orange-400 bg-orange-500/20';
      case 'VERY_BEARISH': return 'text-red-400 bg-red-500/20';
      default: return 'text-gray-400 bg-gray-500/20';
    }
  };

  const getSentimentLevelText = (level: string) => {
    switch (level) {
      case 'VERY_BULLISH': return '매우 강세';
      case 'BULLISH': return '강세';
      case 'NEUTRAL': return '중립';
      case 'BEARISH': return '약세';
      case 'VERY_BEARISH': return '매우 약세';
      default: return '알 수 없음';
    }
  };

  return (
    <div className="card">
      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
        <span>💬</span>
        소셜 센티먼트 분석
      </h3>

      {/* 메인 점수 */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="text-3xl font-bold text-white">
            {sentiment.overallScore > 0 ? '+' : ''}{sentiment.overallScore}
          </div>
          <span className={`text-sm px-2 py-1 rounded ${getSentimentLevelColor(sentiment.sentimentLevel)}`}>
            {getSentimentLevelText(sentiment.sentimentLevel)}
          </span>
        </div>

        {/* 히스토리 차트 */}
        <div className="w-40 h-16">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={sentiment.history}>
              <Line
                type="monotone"
                dataKey="sentimentScore"
                stroke="#8b5cf6"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 플랫폼별 분석 */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {/* 트위터 */}
        <div className="p-3 rounded-lg bg-crypto-dark/50">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-blue-400">𝕏</span>
            <span className="text-sm font-medium">트위터</span>
          </div>
          <div className={`text-lg font-bold ${sentiment.twitter.sentimentScore >= 0 ? 'text-green-400' : 'text-red-400'}`}>
            {sentiment.twitter.sentimentScore > 0 ? '+' : ''}{sentiment.twitter.sentimentScore}
          </div>
          <div className="text-xs text-gray-400">
            {sentiment.twitter.mentions24h.toLocaleString()} 멘션
            <span className={sentiment.twitter.mentionChange24h >= 0 ? 'text-green-400' : 'text-red-400'}>
              {' '}({sentiment.twitter.mentionChange24h > 0 ? '+' : ''}{sentiment.twitter.mentionChange24h}%)
            </span>
          </div>
        </div>

        {/* 레딧 */}
        <div className="p-3 rounded-lg bg-crypto-dark/50">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-orange-400">🔴</span>
            <span className="text-sm font-medium">레딧</span>
          </div>
          <div className={`text-lg font-bold ${sentiment.reddit.sentimentScore >= 0 ? 'text-green-400' : 'text-red-400'}`}>
            {sentiment.reddit.sentimentScore > 0 ? '+' : ''}{sentiment.reddit.sentimentScore}
          </div>
          <div className="text-xs text-gray-400">
            {sentiment.reddit.posts24h} 게시글
            <span className={sentiment.reddit.postChange24h >= 0 ? 'text-green-400' : 'text-red-400'}>
              {' '}({sentiment.reddit.postChange24h > 0 ? '+' : ''}{sentiment.reddit.postChange24h}%)
            </span>
          </div>
        </div>

        {/* 뉴스 */}
        <div className="p-3 rounded-lg bg-crypto-dark/50">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-purple-400">📰</span>
            <span className="text-sm font-medium">뉴스</span>
          </div>
          <div className={`text-lg font-bold ${sentiment.news.sentimentScore >= 0 ? 'text-green-400' : 'text-red-400'}`}>
            {sentiment.news.sentimentScore > 0 ? '+' : ''}{sentiment.news.sentimentScore}
          </div>
          <div className="text-xs text-gray-400">
            {sentiment.news.articles24h} 기사
          </div>
        </div>
      </div>

      {/* 상관관계 */}
      <div className="p-3 rounded-lg bg-crypto-dark/50 mb-4">
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-400">가격-센티먼트 상관관계</span>
          <span className="text-sm font-medium text-white">
            {(sentiment.correlation.sentimentPriceCorrelation * 100).toFixed(0)}%
          </span>
        </div>
        {sentiment.correlation.leadingIndicator && (
          <div className="text-xs text-blue-400 mt-1">
            센티먼트가 가격을 평균 {sentiment.correlation.typicalLagHours}시간 선행
          </div>
        )}
      </div>

      {/* 경고 신호 */}
      {sentiment.alerts.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-gray-300">경고 신호</h4>
          {sentiment.alerts.map((alert, index) => (
            <div
              key={index}
              className={`p-2 rounded text-sm flex items-center gap-2 ${
                alert.severity === 'HIGH'
                  ? 'bg-red-500/20 text-red-400'
                  : alert.severity === 'MEDIUM'
                  ? 'bg-yellow-500/20 text-yellow-400'
                  : 'bg-blue-500/20 text-blue-400'
              }`}
            >
              <span>⚠</span>
              {alert.message}
            </div>
          ))}
        </div>
      )}

      {/* 해시태그 */}
      <div className="mt-4">
        <div className="flex flex-wrap gap-2">
          {sentiment.twitter.trendingHashtags.map((tag, i) => (
            <span key={i} className="text-xs px-2 py-1 bg-blue-500/20 text-blue-400 rounded">
              {tag}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

// useCoinSentiment hook import를 위한 re-export
import { useCoinSentiment } from '../../hooks/useDegen';
