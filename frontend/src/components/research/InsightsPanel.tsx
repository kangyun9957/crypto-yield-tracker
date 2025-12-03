interface Props {
  insights: string[];
  risks: string[];
  keyPriceDrivers: string[];
}

export function InsightsPanel({ insights, risks, keyPriceDrivers }: Props) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {/* Insights (Strengths) */}
      <div className="bg-crypto-card border border-crypto-border rounded-xl p-4">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center">
            <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-white">강점 (Insights)</h3>
        </div>
        <ul className="space-y-3">
          {insights.length > 0 ? (
            insights.map((insight, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="text-green-400 mt-1">+</span>
                <span className="text-gray-300 text-sm">{insight}</span>
              </li>
            ))
          ) : (
            <li className="text-gray-500 text-sm">분석된 강점이 없습니다</li>
          )}
        </ul>
      </div>

      {/* Risks */}
      <div className="bg-crypto-card border border-crypto-border rounded-xl p-4">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-full bg-red-500/20 flex items-center justify-center">
            <svg className="w-5 h-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-white">리스크 (Risks)</h3>
        </div>
        <ul className="space-y-3">
          {risks.length > 0 ? (
            risks.map((risk, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="text-red-400 mt-1">!</span>
                <span className="text-gray-300 text-sm">{risk}</span>
              </li>
            ))
          ) : (
            <li className="text-gray-500 text-sm">분석된 리스크가 없습니다</li>
          )}
        </ul>
      </div>

      {/* Key Price Drivers */}
      <div className="bg-crypto-card border border-crypto-border rounded-xl p-4">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-full bg-yellow-500/20 flex items-center justify-center">
            <svg className="w-5 h-5 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-white">핵심 가격 변수</h3>
        </div>
        <ol className="space-y-3">
          {keyPriceDrivers.map((driver, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <span className="w-5 h-5 rounded-full bg-yellow-500/20 text-yellow-400 text-xs flex items-center justify-center flex-shrink-0">
                {idx + 1}
              </span>
              <span className="text-gray-300 text-sm">{driver}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
