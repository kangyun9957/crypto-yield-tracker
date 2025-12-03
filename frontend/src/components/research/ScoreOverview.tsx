import type { ResearchReport } from '../../services/api';

interface Props {
  report: ResearchReport;
}

const gradeColors: Record<string, string> = {
  'A+': 'from-green-400 to-emerald-500',
  'A': 'from-green-500 to-emerald-600',
  'B+': 'from-blue-400 to-cyan-500',
  'B': 'from-blue-500 to-cyan-600',
  'C+': 'from-yellow-400 to-amber-500',
  'C': 'from-yellow-500 to-amber-600',
  'D': 'from-orange-500 to-red-500',
  'F': 'from-red-500 to-red-700',
};

const gradeTextColors: Record<string, string> = {
  'A+': 'text-green-400',
  'A': 'text-green-500',
  'B+': 'text-blue-400',
  'B': 'text-blue-500',
  'C+': 'text-yellow-400',
  'C': 'text-yellow-500',
  'D': 'text-orange-500',
  'F': 'text-red-500',
};

export function ScoreOverview({ report }: Props) {
  const { totalScore, grade, name, symbol, image, analyzedAt, rawData } = report;

  const scorePercentage = totalScore;
  const gradientClass = gradeColors[grade] || gradeColors['C'];
  const textColorClass = gradeTextColors[grade] || gradeTextColors['C'];

  return (
    <div className="bg-crypto-card border border-crypto-border rounded-xl p-6">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <img src={image} alt={name} className="w-12 h-12 rounded-full" />
        <div>
          <h2 className="text-xl font-bold text-white">{name}</h2>
          <p className="text-gray-400">{symbol} | Rank #{rawData.marketCapRank}</p>
        </div>
        <div className="ml-auto text-right">
          <p className="text-sm text-gray-400">분석 시간</p>
          <p className="text-sm text-gray-300">
            {new Date(analyzedAt).toLocaleString('ko-KR')}
          </p>
        </div>
      </div>

      {/* Score Circle */}
      <div className="flex items-center justify-center gap-8">
        {/* Circular Progress */}
        <div className="relative w-40 h-40">
          <svg className="w-full h-full transform -rotate-90">
            {/* Background circle */}
            <circle
              cx="80"
              cy="80"
              r="70"
              stroke="#1f2937"
              strokeWidth="12"
              fill="transparent"
            />
            {/* Progress circle */}
            <circle
              cx="80"
              cy="80"
              r="70"
              stroke={`url(#gradient-${grade})`}
              strokeWidth="12"
              fill="transparent"
              strokeLinecap="round"
              strokeDasharray={`${scorePercentage * 4.4} 440`}
            />
            <defs>
              <linearGradient id={`gradient-${grade}`} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" className={gradientClass.split(' ')[0].replace('from-', 'stop-')} stopColor="currentColor" />
                <stop offset="100%" className={gradientClass.split(' ')[1].replace('to-', 'stop-')} stopColor="currentColor" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`text-4xl font-bold ${textColorClass}`}>{totalScore}</span>
            <span className="text-gray-400 text-sm">/100</span>
          </div>
        </div>

        {/* Grade */}
        <div className="text-center">
          <div className={`text-6xl font-bold bg-gradient-to-r ${gradientClass} bg-clip-text text-transparent`}>
            {grade}
          </div>
          <p className="text-gray-400 mt-2">Overall Grade</p>
        </div>

        {/* Quick Stats */}
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <span className="text-gray-400 w-20">현재가</span>
            <span className="text-white font-semibold">
              ${rawData.price.toLocaleString(undefined, { maximumFractionDigits: 2 })}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-gray-400 w-20">24h</span>
            <span className={rawData.priceChange24h >= 0 ? 'text-green-400' : 'text-red-400'}>
              {rawData.priceChange24h >= 0 ? '+' : ''}{rawData.priceChange24h.toFixed(2)}%
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-gray-400 w-20">시총</span>
            <span className="text-white">
              ${(rawData.marketCap / 1e9).toFixed(2)}B
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-gray-400 w-20">ATH 대비</span>
            <span className="text-yellow-400">
              {((rawData.price / rawData.ath) * 100).toFixed(1)}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
