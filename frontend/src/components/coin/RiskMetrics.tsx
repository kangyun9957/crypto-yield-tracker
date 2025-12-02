import { useCoinRiskMetrics } from '../../hooks/useDegen';
import { Loading } from '../common/Loading';

interface Props {
  coinId: string;
}

// 리스크 레벨 색상
const riskColors = {
  LOW: 'text-green-400 bg-green-500/20',
  MEDIUM: 'text-yellow-400 bg-yellow-500/20',
  HIGH: 'text-orange-400 bg-orange-500/20',
  VERY_HIGH: 'text-red-400 bg-red-500/20',
};

const riskLabels = {
  LOW: '낮음',
  MEDIUM: '보통',
  HIGH: '높음',
  VERY_HIGH: '매우 높음',
};

function formatPercent(value: number): string {
  return `${(value * 100).toFixed(2)}%`;
}

function formatRatio(value: number): string {
  if (!isFinite(value)) return 'N/A';
  return value.toFixed(2);
}

// 메트릭 설명 툴팁
const metricDescriptions: Record<string, string> = {
  sharpeRatio: '위험 대비 수익률. 1 이상이면 양호, 2 이상이면 우수',
  sortinoRatio: '하락 위험 대비 수익률. 샤프 비율보다 더 정교한 지표',
  volatility: '연간 변동성. 가격 변동의 표준편차',
  maxDrawdown: '고점 대비 최대 하락폭',
  var95: '95% 확률로 하루 최대 손실 예상치',
  winRate: '가격이 상승한 날의 비율',
};

function MetricCard({
  label,
  value,
  description,
  format = 'number',
  good = 'high',
}: {
  label: string;
  value: number;
  description: string;
  format?: 'number' | 'percent' | 'ratio';
  good?: 'high' | 'low';
}) {
  const displayValue = format === 'percent' ? formatPercent(value) :
                       format === 'ratio' ? formatRatio(value) :
                       value.toFixed(2);

  const isGood = good === 'high' ? value > 0 : value < 0.3;

  return (
    <div className="p-3 bg-crypto-dark/50 rounded-lg">
      <div className="flex items-center justify-between mb-1">
        <span className="text-sm text-gray-400">{label}</span>
        <span className="text-xs text-gray-500 cursor-help" title={description}>
          ?
        </span>
      </div>
      <div className={`text-lg font-bold ${isGood ? 'text-green-400' : 'text-white'}`}>
        {displayValue}
      </div>
    </div>
  );
}

export function RiskMetrics({ coinId }: Props) {
  const { data: metrics, isLoading, error } = useCoinRiskMetrics(coinId);

  if (isLoading) return <Loading />;
  if (error || !metrics) {
    return (
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">리스크 분석</h3>
        <p className="text-gray-400 text-sm">리스크 데이터를 불러올 수 없습니다.</p>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">리스크 분석</h3>
        <span className={`px-3 py-1 rounded-full text-sm font-medium ${riskColors[metrics.riskLevel]}`}>
          {riskLabels[metrics.riskLevel]}
        </span>
      </div>

      {/* 리스크 스코어 게이지 */}
      <div className="mb-6">
        <div className="flex justify-between text-sm mb-2">
          <span className="text-gray-400">리스크 점수</span>
          <span className="font-medium">{metrics.riskScore}/100</span>
        </div>
        <div className="h-3 bg-crypto-dark rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-500 ${
              metrics.riskScore < 30 ? 'bg-green-500' :
              metrics.riskScore < 50 ? 'bg-yellow-500' :
              metrics.riskScore < 70 ? 'bg-orange-500' : 'bg-red-500'
            }`}
            style={{ width: `${metrics.riskScore}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-gray-500 mt-1">
          <span>안전</span>
          <span>위험</span>
        </div>
      </div>

      {/* 주요 메트릭 */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <MetricCard
          label="샤프 비율"
          value={metrics.sharpeRatio}
          description={metricDescriptions.sharpeRatio}
          format="ratio"
          good="high"
        />
        <MetricCard
          label="소르티노 비율"
          value={metrics.sortinoRatio}
          description={metricDescriptions.sortinoRatio}
          format="ratio"
          good="high"
        />
        <MetricCard
          label="연간 변동성"
          value={metrics.volatility / 100}
          description={metricDescriptions.volatility}
          format="percent"
          good="low"
        />
        <MetricCard
          label="최대 낙폭"
          value={metrics.maxDrawdown}
          description={metricDescriptions.maxDrawdown}
          format="percent"
          good="low"
        />
      </div>

      {/* 상세 메트릭 */}
      <div className="border-t border-gray-700 pt-4">
        <h4 className="text-sm font-medium text-gray-400 mb-3">상세 지표</h4>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-400">30일 변동성</span>
            <span>{metrics.volatility30d.toFixed(2)}%</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">칼마 비율</span>
            <span>{formatRatio(metrics.calmarRatio)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">95% VaR (일일)</span>
            <span className="text-red-400">-{formatPercent(metrics.var95)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">현재 낙폭</span>
            <span className={metrics.currentDrawdown > 0.1 ? 'text-red-400' : ''}>
              {formatPercent(metrics.currentDrawdown)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">상승일 비율</span>
            <span className={metrics.winRate > 0.5 ? 'text-green-400' : ''}>
              {formatPercent(metrics.winRate)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">손익 비율</span>
            <span>{formatRatio(metrics.gainLossRatio)}</span>
          </div>
        </div>
      </div>

      {/* 해석 */}
      <div className="mt-4 p-3 bg-crypto-dark/30 rounded-lg text-sm">
        <p className="text-gray-300">
          {metrics.sharpeRatio > 1 ? (
            <>샤프 비율이 양호하여 <span className="text-green-400">리스크 대비 수익률이 좋습니다</span>.</>
          ) : metrics.sharpeRatio > 0 ? (
            <>리스크 대비 수익률이 <span className="text-yellow-400">보통 수준</span>입니다.</>
          ) : (
            <>현재 <span className="text-red-400">수익률이 무위험 수익률보다 낮습니다</span>.</>
          )}
          {' '}
          {metrics.maxDrawdown > 0.5 ? (
            <>최대 낙폭이 50%를 초과하여 <span className="text-red-400">고위험 자산</span>입니다.</>
          ) : metrics.maxDrawdown > 0.3 ? (
            <>최대 낙폭이 30%를 초과하여 <span className="text-yellow-400">변동성에 주의</span>가 필요합니다.</>
          ) : null}
        </p>
      </div>
    </div>
  );
}
