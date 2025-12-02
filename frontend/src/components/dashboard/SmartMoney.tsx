import { useSmartMoneyLeaderboard, useSmartMoneyEthFlow } from '../../hooks/useDegen';
import { Loading } from '../common/Loading';
import { ResponsiveContainer, Tooltip, BarChart, Bar } from 'recharts';
import type { SmartMoneyWallet, SmartMoneyFlow, SmartMoneyLeaderboard } from '../../services/api';

function formatUsd(value: number): string {
  if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
  if (value >= 1e6) return `$${(value / 1e6).toFixed(1)}M`;
  if (value >= 1e3) return `$${(value / 1e3).toFixed(0)}K`;
  return `$${value.toFixed(0)}`;
}

function formatTime(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const hours = Math.floor(diff / 3600000);
  if (hours < 1) return '방금 전';
  if (hours < 24) return `${hours}시간 전`;
  return `${Math.floor(hours / 24)}일 전`;
}

// 신호 색상/텍스트
function getSignalStyle(signal: SmartMoneyFlow['signal']) {
  switch (signal) {
    case 'STRONG_BUY': return { color: 'text-green-400', bg: 'bg-green-500/20', text: '강력 매수' };
    case 'BUY': return { color: 'text-emerald-400', bg: 'bg-emerald-500/20', text: '매수' };
    case 'NEUTRAL': return { color: 'text-gray-400', bg: 'bg-gray-500/20', text: '중립' };
    case 'SELL': return { color: 'text-orange-400', bg: 'bg-orange-500/20', text: '매도' };
    case 'STRONG_SELL': return { color: 'text-red-400', bg: 'bg-red-500/20', text: '강력 매도' };
  }
}

// 카테고리 레이블
function getCategoryLabel(category: SmartMoneyWallet['category']) {
  switch (category) {
    case 'WHALE': return '고래';
    case 'FUND': return '펀드';
    case 'MARKET_MAKER': return 'MM';
    case 'DEX_TRADER': return 'DEX';
    case 'EARLY_INVESTOR': return '초기투자';
    case 'INFLUENCER': return '인플루언서';
    default: return category;
  }
}

// 스마트 머니 플로우 카드
function SmartMoneyFlowCard({ flow }: { flow: SmartMoneyFlow }) {
  const signalStyle = getSignalStyle(flow.signal);
  const netFlowPositive = flow.netSmartMoneyFlow >= 0;

  // 플로우 차트 데이터
  const chartData = flow.history.map(h => ({
    time: new Date(h.timestamp).toLocaleTimeString('ko-KR', { hour: '2-digit' }),
    flow: h.netFlow / 1000000, // M 단위
  }));

  return (
    <div className="p-4 rounded-lg bg-crypto-dark/50 border border-crypto-border/50">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-lg font-bold">{flow.symbol}</span>
          <span className={`text-xs px-2 py-0.5 rounded ${signalStyle.bg} ${signalStyle.color}`}>
            {signalStyle.text}
          </span>
        </div>
        <span className="text-xs text-gray-400">{flow.timeframe}</span>
      </div>

      {/* 플로우 수치 */}
      <div className="grid grid-cols-3 gap-3 mb-4">
        <div>
          <div className="text-xs text-gray-400">유입</div>
          <div className="text-sm font-medium text-green-400">
            +{formatUsd(flow.smartMoneyInflow)}
          </div>
        </div>
        <div>
          <div className="text-xs text-gray-400">유출</div>
          <div className="text-sm font-medium text-red-400">
            -{formatUsd(flow.smartMoneyOutflow)}
          </div>
        </div>
        <div>
          <div className="text-xs text-gray-400">순 플로우</div>
          <div className={`text-sm font-bold ${netFlowPositive ? 'text-green-400' : 'text-red-400'}`}>
            {netFlowPositive ? '+' : ''}{formatUsd(flow.netSmartMoneyFlow)}
          </div>
        </div>
      </div>

      {/* 미니 차트 */}
      <div className="h-16 mb-3">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData}>
            <Bar
              dataKey="flow"
              fill="#8b5cf6"
              radius={[2, 2, 0, 0]}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1a1b23',
                border: '1px solid #2a2b35',
                borderRadius: '4px',
                fontSize: '12px',
              }}
              formatter={(value: number) => [`${value.toFixed(2)}M`, '순 플로우']}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* 추가 정보 */}
      <div className="flex items-center justify-between text-xs text-gray-400">
        <span>{flow.uniqueSmartWallets} 스마트 지갑</span>
        <span className={`font-medium ${
          flow.flowStrength === 'VERY_STRONG' ? 'text-purple-400' :
          flow.flowStrength === 'STRONG' ? 'text-blue-400' :
          flow.flowStrength === 'MODERATE' ? 'text-yellow-400' :
          'text-gray-400'
        }`}>
          {flow.flowStrength === 'VERY_STRONG' ? '매우 강함' :
           flow.flowStrength === 'STRONG' ? '강함' :
           flow.flowStrength === 'MODERATE' ? '보통' : '약함'}
        </span>
      </div>
    </div>
  );
}

// 탑 퍼포머 아이템
function TopPerformerItem({ wallet, rank }: { wallet: SmartMoneyWallet; rank: number }) {
  return (
    <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-crypto-dark/50 transition">
      <span className="w-6 text-center font-bold text-gray-500">#{rank}</span>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-medium text-white truncate">{wallet.label}</span>
          <span className="text-xs px-1.5 py-0.5 rounded bg-crypto-border text-gray-300">
            {getCategoryLabel(wallet.category)}
          </span>
        </div>
        <div className="text-xs text-gray-400">{formatUsd(wallet.totalValueUsd)}</div>
      </div>
      <div className="text-right">
        <div className={`font-bold ${wallet.profitLoss30d >= 0 ? 'text-green-400' : 'text-red-400'}`}>
          {wallet.profitLoss30d >= 0 ? '+' : ''}{wallet.profitLoss30d.toFixed(1)}%
        </div>
        <div className="text-xs text-gray-500">30일 수익</div>
      </div>
    </div>
  );
}

// 최근 대형 이동 아이템
function BigMoveItem({ move }: { move: SmartMoneyLeaderboard['recentBigMoves'][0] }) {
  return (
    <div className="flex items-center justify-between p-2 rounded-lg bg-crypto-dark/30">
      <div className="flex items-center gap-2">
        <span className={`text-lg ${move.type === 'BUY' ? 'text-green-400' : 'text-red-400'}`}>
          {move.type === 'BUY' ? '↑' : '↓'}
        </span>
        <div>
          <div className="text-sm font-medium text-white">{move.label}</div>
          <div className="text-xs text-gray-400">{move.token}</div>
        </div>
      </div>
      <div className="text-right">
        <div className={`text-sm font-bold ${move.type === 'BUY' ? 'text-green-400' : 'text-red-400'}`}>
          {move.type === 'BUY' ? '+' : '-'}{formatUsd(move.valueUsd)}
        </div>
        <div className="text-xs text-gray-500">{formatTime(move.timestamp)}</div>
      </div>
    </div>
  );
}

// 메인 스마트 머니 위젯
export function SmartMoneyWidget() {
  const { data: leaderboard, isLoading: lbLoading } = useSmartMoneyLeaderboard();
  const { data: ethFlow, isLoading: flowLoading } = useSmartMoneyEthFlow();

  const isLoading = lbLoading || flowLoading;

  if (isLoading) {
    return (
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">스마트 머니 트래커</h3>
        <Loading />
      </div>
    );
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <span>🐋</span>
          스마트 머니 트래커
        </h3>
        <span className="text-xs text-gray-400">실시간</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* ETH 스마트 머니 플로우 */}
        <div>
          <h4 className="text-sm font-medium text-gray-300 mb-3">ETH 스마트 머니 플로우</h4>
          {ethFlow ? (
            <SmartMoneyFlowCard flow={ethFlow} />
          ) : (
            <p className="text-gray-400 text-sm">데이터 없음</p>
          )}

          {/* 카테고리별 플로우 */}
          {ethFlow && ethFlow.flowByCategory.length > 0 && (
            <div className="mt-4">
              <h5 className="text-xs text-gray-400 mb-2">카테고리별 순 플로우</h5>
              <div className="space-y-2">
                {ethFlow.flowByCategory.map((cat, i) => (
                  <div key={i} className="flex items-center justify-between text-sm">
                    <span className="text-gray-300">{getCategoryLabel(cat.category as any)}</span>
                    <span className={cat.netFlow >= 0 ? 'text-green-400' : 'text-red-400'}>
                      {cat.netFlow >= 0 ? '+' : ''}{formatUsd(cat.netFlow)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* 리더보드 & 최근 이동 */}
        <div className="space-y-4">
          {/* 탑 퍼포머 */}
          <div>
            <h4 className="text-sm font-medium text-gray-300 mb-3">30일 수익률 Top</h4>
            <div className="space-y-1">
              {leaderboard?.topPerformers.slice(0, 5).map((wallet, i) => (
                <TopPerformerItem key={wallet.address} wallet={wallet} rank={i + 1} />
              ))}
            </div>
          </div>

          {/* 최근 대형 이동 */}
          <div>
            <h4 className="text-sm font-medium text-gray-300 mb-3">최근 대형 이동</h4>
            <div className="space-y-2">
              {leaderboard?.recentBigMoves.slice(0, 3).map((move, i) => (
                <BigMoveItem key={i} move={move} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// 간단한 대시보드 위젯 버전
export function SmartMoneyCompact() {
  const { data: ethFlow, isLoading } = useSmartMoneyEthFlow();

  if (isLoading || !ethFlow) {
    return (
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">스마트 머니</h3>
        <Loading />
      </div>
    );
  }

  const signalStyle = getSignalStyle(ethFlow.signal);
  const netFlowPositive = ethFlow.netSmartMoneyFlow >= 0;

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold flex items-center gap-2">
          <span>🐋</span>
          스마트 머니
        </h3>
        <span className={`text-xs px-2 py-0.5 rounded ${signalStyle.bg} ${signalStyle.color}`}>
          {signalStyle.text}
        </span>
      </div>

      <div className="text-center mb-4">
        <div className="text-xs text-gray-400 mb-1">ETH 순 플로우 (24h)</div>
        <div className={`text-2xl font-bold ${netFlowPositive ? 'text-green-400' : 'text-red-400'}`}>
          {netFlowPositive ? '+' : ''}{formatUsd(ethFlow.netSmartMoneyFlow)}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 text-center text-sm">
        <div>
          <div className="text-xs text-gray-400">유입</div>
          <div className="font-medium text-green-400">+{formatUsd(ethFlow.smartMoneyInflow)}</div>
        </div>
        <div>
          <div className="text-xs text-gray-400">유출</div>
          <div className="font-medium text-red-400">-{formatUsd(ethFlow.smartMoneyOutflow)}</div>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-crypto-border/50">
        <div className="flex items-center justify-between text-xs text-gray-400">
          <span>{ethFlow.uniqueSmartWallets} 스마트 지갑 활동</span>
          <span className={`font-medium ${
            ethFlow.flowStrength === 'VERY_STRONG' || ethFlow.flowStrength === 'STRONG'
              ? netFlowPositive ? 'text-green-400' : 'text-red-400'
              : 'text-gray-400'
          }`}>
            신호 강도: {
              ethFlow.flowStrength === 'VERY_STRONG' ? '매우 강함' :
              ethFlow.flowStrength === 'STRONG' ? '강함' :
              ethFlow.flowStrength === 'MODERATE' ? '보통' : '약함'
            }
          </span>
        </div>
      </div>
    </div>
  );
}
