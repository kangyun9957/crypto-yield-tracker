import type { ResearchOutlook, ResearchPeerComparison } from '../../services/api';

interface Props {
  outlook: ResearchOutlook;
  peerComparison: ResearchPeerComparison;
}

const biasConfig = {
  bullish: {
    icon: '🟢',
    label: '강세',
    color: 'text-green-400',
    bgColor: 'bg-green-500/20',
    borderColor: 'border-green-500/30',
  },
  neutral: {
    icon: '🟡',
    label: '중립',
    color: 'text-yellow-400',
    bgColor: 'bg-yellow-500/20',
    borderColor: 'border-yellow-500/30',
  },
  bearish: {
    icon: '🔴',
    label: '약세',
    color: 'text-red-400',
    bgColor: 'bg-red-500/20',
    borderColor: 'border-red-500/30',
  },
};

const periodLabels = {
  shortTerm: { label: '단기', period: '1-4주' },
  midTerm: { label: '중기', period: '1-6개월' },
  longTerm: { label: '장기', period: '6개월+' },
};

export function OutlookSection({ outlook, peerComparison }: Props) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {/* Outlook Cards */}
      <div className="lg:col-span-2 bg-crypto-card border border-crypto-border rounded-xl p-4">
        <h3 className="text-lg font-semibold text-white mb-4">전망 (Outlook)</h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {(Object.keys(outlook) as Array<keyof ResearchOutlook>).map((period) => {
            const data = outlook[period];
            const config = biasConfig[data.bias];
            const periodInfo = periodLabels[period];

            return (
              <div
                key={period}
                className={`rounded-lg border ${config.borderColor} ${config.bgColor} p-4`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-400 text-sm">{periodInfo.label}</span>
                  <span className="text-gray-500 text-xs">{periodInfo.period}</span>
                </div>

                <div className="flex items-center gap-2 mb-3">
                  <span className="text-2xl">{config.icon}</span>
                  <span className={`text-xl font-bold ${config.color}`}>
                    {config.label}
                  </span>
                </div>

                <p className="text-gray-300 text-sm leading-relaxed">
                  {data.summary}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Peer Comparison */}
      <div className="bg-crypto-card border border-crypto-border rounded-xl p-4">
        <h3 className="text-lg font-semibold text-white mb-4">피어 비교</h3>

        <div className="space-y-4">
          {/* Category */}
          <div>
            <span className="text-gray-400 text-sm">카테고리</span>
            <div className="mt-1">
              <span className="px-3 py-1 bg-purple-500/20 text-purple-400 rounded-full text-sm">
                {peerComparison.category}
              </span>
            </div>
          </div>

          {/* Ranking */}
          <div>
            <span className="text-gray-400 text-sm">카테고리 내 순위</span>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-3xl font-bold text-white">
                {peerComparison.ranking}
              </span>
              <span className="text-gray-400">
                / {peerComparison.totalInCategory}
              </span>
            </div>
          </div>

          {/* Position */}
          <div>
            <span className="text-gray-400 text-sm">상대 위치</span>
            <div className="mt-1">
              <span className={`px-3 py-1 rounded-full text-sm ${
                peerComparison.vsAverage === '최상위' || peerComparison.vsAverage.includes('상위')
                  ? 'bg-green-500/20 text-green-400'
                  : peerComparison.vsAverage === '평균'
                  ? 'bg-yellow-500/20 text-yellow-400'
                  : 'bg-red-500/20 text-red-400'
              }`}>
                {peerComparison.vsAverage}
              </span>
            </div>
          </div>

          {/* Peers */}
          <div>
            <span className="text-gray-400 text-sm">비교 대상</span>
            <div className="flex flex-wrap gap-2 mt-2">
              {peerComparison.peers.map((peer) => (
                <span
                  key={peer}
                  className="px-2 py-1 bg-gray-700 text-gray-300 rounded text-xs"
                >
                  {peer}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
