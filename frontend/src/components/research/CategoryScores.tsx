import type { ResearchScores } from '../../services/api';

interface Props {
  scores: ResearchScores;
}

interface CategoryConfig {
  key: keyof ResearchScores;
  label: string;
  maxScore: number;
  color: string;
  bgColor: string;
  items: { key: string; label: string; max: number }[];
}

const categories: CategoryConfig[] = [
  {
    key: 'technicalAnalysis',
    label: 'Technical Analysis',
    maxScore: 30,
    color: 'bg-purple-500',
    bgColor: 'bg-purple-500/20',
    items: [
      { key: 'momentum', label: '모멘텀', max: 12 },
      { key: 'athPosition', label: 'ATH 위치', max: 8 },
      { key: 'volumeTrend', label: '거래량', max: 10 },
    ],
  },
  {
    key: 'tokenomics',
    label: 'Tokenomics',
    maxScore: 30,
    color: 'bg-blue-500',
    bgColor: 'bg-blue-500/20',
    items: [
      { key: 'marketCap', label: '시가총액', max: 8 },
      { key: 'circulatingRatio', label: '유통비율', max: 8 },
      { key: 'fdvRatio', label: 'FDV 비율', max: 7 },
      { key: 'concentration', label: '집중도', max: 7 },
    ],
  },
  {
    key: 'onChain',
    label: 'On-Chain',
    maxScore: 20,
    color: 'bg-green-500',
    bgColor: 'bg-green-500/20',
    items: [
      { key: 'activeAddresses', label: '활성주소', max: 8 },
      { key: 'tvl', label: 'TVL', max: 6 },
      { key: 'networkGrowth', label: '네트워크 성장', max: 6 },
    ],
  },
  {
    key: 'fundamentals',
    label: 'Fundamentals',
    maxScore: 20,
    color: 'bg-orange-500',
    bgColor: 'bg-orange-500/20',
    items: [
      { key: 'projectAge', label: '프로젝트 연령', max: 5 },
      { key: 'devActivity', label: '개발활동', max: 5 },
      { key: 'exchangeListing', label: '거래소 상장', max: 5 },
      { key: 'community', label: '커뮤니티', max: 5 },
    ],
  },
];

function ScoreBar({ value, max, color }: { value: number; max: number; color: string }) {
  const percentage = (value / max) * 100;

  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-2 bg-gray-700 rounded-full overflow-hidden">
        <div
          className={`h-full ${color} rounded-full transition-all duration-500`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      <span className="text-sm text-gray-300 w-16 text-right">
        {value.toFixed(1)}/{max}
      </span>
    </div>
  );
}

export function CategoryScores({ scores }: Props) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {categories.map((category) => {
        const categoryScores = scores[category.key];
        const totalScore = categoryScores.total;
        const percentage = (totalScore / category.maxScore) * 100;

        return (
          <div
            key={category.key}
            className="bg-crypto-card border border-crypto-border rounded-xl p-4"
          >
            {/* Category Header */}
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white">{category.label}</h3>
              <div className={`px-3 py-1 rounded-full ${category.bgColor}`}>
                <span className="text-white font-bold">
                  {totalScore.toFixed(1)}/{category.maxScore}
                </span>
              </div>
            </div>

            {/* Main Progress Bar */}
            <div className="mb-4">
              <div className="h-3 bg-gray-700 rounded-full overflow-hidden">
                <div
                  className={`h-full ${category.color} rounded-full transition-all duration-500`}
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>

            {/* Sub Items */}
            <div className="space-y-3">
              {category.items.map((item) => {
                const value = (categoryScores as any)[item.key] as number;
                return (
                  <div key={item.key}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-400">{item.label}</span>
                    </div>
                    <ScoreBar value={value} max={item.max} color={category.color} />
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
