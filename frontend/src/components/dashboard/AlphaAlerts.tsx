import { useFundedProjects, useNoTokenProtocols } from '../../hooks/useDegen';
import { Loading } from '../common/Loading';

function formatAmount(amount: number): string {
  if (amount >= 1e9) return `$${(amount / 1e9).toFixed(1)}B`;
  if (amount >= 1e6) return `$${(amount / 1e6).toFixed(0)}M`;
  return `$${amount.toLocaleString()}`;
}

function formatTVL(tvl: number): string {
  if (tvl >= 1e9) return `$${(tvl / 1e9).toFixed(2)}B`;
  if (tvl >= 1e6) return `$${(tvl / 1e6).toFixed(0)}M`;
  return `$${tvl.toLocaleString()}`;
}

export function AlphaAlerts() {
  const { data: funded, isLoading: loadingFunded } = useFundedProjects();
  const { data: noToken, isLoading: loadingNoToken } = useNoTokenProtocols();

  const isLoading = loadingFunded || loadingNoToken;

  // 최근 펀딩 (에어드랍 가능성 높음)
  const recentFunding = funded?.slice(0, 3) || [];

  // 토큰 없는 고TVL 프로토콜
  const topNoToken = noToken?.slice(0, 3) || [];

  return (
    <div className="card">
      <h3 className="text-lg font-semibold mb-4 flex items-center">
        <span className="mr-2">🔥</span>
        Alpha Alerts
      </h3>

      {isLoading ? (
        <Loading />
      ) : (
        <div className="space-y-4">
          {/* 최근 펀딩 */}
          {recentFunding.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-gray-400 mb-2">
                💰 최근 대규모 펀딩 (에어드랍 예상)
              </h4>
              <div className="space-y-2">
                {recentFunding.map((project: any, index: number) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-2 rounded bg-crypto-dark/50 border-l-2 border-crypto-green"
                  >
                    <div>
                      <span className="text-sm font-medium text-white">
                        {project.name}
                      </span>
                      <span className="text-xs text-gray-400 ml-2">
                        {project.round}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-bold text-crypto-green">
                        {formatAmount(project.amount)}
                      </span>
                      <span
                        className={`text-xs ml-2 px-1.5 py-0.5 rounded ${
                          project.airdropPotential === 'HIGH'
                            ? 'bg-green-500/20 text-green-400'
                            : project.airdropPotential === 'MEDIUM'
                            ? 'bg-yellow-500/20 text-yellow-400'
                            : 'bg-gray-500/20 text-gray-400'
                        }`}
                      >
                        {project.airdropPotential}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 토큰 없는 프로토콜 */}
          {topNoToken.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-gray-400 mb-2">
                🎯 토큰 미발행 고TVL 프로토콜
              </h4>
              <div className="space-y-2">
                {topNoToken.map((protocol: any, index: number) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-2 rounded bg-crypto-dark/50 border-l-2 border-crypto-purple"
                  >
                    <div>
                      <span className="text-sm font-medium text-white">
                        {protocol.name}
                      </span>
                      <span className="text-xs text-gray-400 ml-2">
                        {protocol.category}
                      </span>
                    </div>
                    <div className="text-sm text-crypto-purple font-mono">
                      TVL {formatTVL(protocol.tvl)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {recentFunding.length === 0 && topNoToken.length === 0 && (
            <p className="text-gray-400 text-sm text-center py-4">
              알림이 없습니다.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
