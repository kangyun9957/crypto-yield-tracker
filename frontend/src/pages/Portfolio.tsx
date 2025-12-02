import { useState } from 'react';
import { useWallet, useManualWallet } from '../hooks/useWallet';
import { usePortfolio, usePortfolioAnalysis } from '../hooks/usePortfolio';
import { Loading } from '../components/common/Loading';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#6366f1'];

function formatUsd(value: number): string {
  if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
  if (value >= 1e6) return `$${(value / 1e6).toFixed(2)}M`;
  if (value >= 1e3) return `$${(value / 1e3).toFixed(2)}K`;
  return `$${value.toFixed(2)}`;
}

function formatTime(timestamp: number): string {
  const date = new Date(timestamp * 1000);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);

  if (diffMins < 60) return `${diffMins}분 전`;
  if (diffMins < 1440) return `${Math.floor(diffMins / 60)}시간 전`;
  return date.toLocaleDateString('ko-KR');
}

// 지갑 연결 컴포넌트
function WalletConnect() {
  const wallet = useWallet();
  const manualWallet = useManualWallet();
  const [inputAddress, setInputAddress] = useState('');
  const [showManual, setShowManual] = useState(false);

  const handleManualConnect = () => {
    if (inputAddress.match(/^0x[a-fA-F0-9]{40}$/)) {
      manualWallet.setWalletAddress(inputAddress);
      setInputAddress('');
      setShowManual(false);
    }
  };

  // 이미 연결된 경우
  if (wallet.isConnected || manualWallet.isConnected) {
    return (
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 px-4 py-2 bg-crypto-card rounded-lg">
          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
          <span className="font-mono text-sm">
            {wallet.shortAddress || manualWallet.shortAddress}
          </span>
        </div>
        <button
          onClick={() => {
            wallet.disconnect();
            manualWallet.setWalletAddress(null);
          }}
          className="px-3 py-2 text-sm text-gray-400 hover:text-white transition"
        >
          연결 해제
        </button>
      </div>
    );
  }

  return (
    <div className="card max-w-md mx-auto text-center">
      <h2 className="text-xl font-bold mb-4">지갑 연결</h2>
      <p className="text-gray-400 mb-6">
        지갑을 연결하여 포트폴리오를 확인하세요
      </p>

      <div className="space-y-4">
        {wallet.hasMetaMask && (
          <button
            onClick={wallet.connect}
            disabled={wallet.isConnecting}
            className="w-full flex items-center justify-center gap-3 px-4 py-3 bg-orange-500/20 border border-orange-500/50 rounded-lg hover:bg-orange-500/30 transition"
          >
            <img
              src="https://upload.wikimedia.org/wikipedia/commons/3/36/MetaMask_Fox.svg"
              alt="MetaMask"
              className="w-6 h-6"
            />
            <span>{wallet.isConnecting ? '연결 중...' : 'MetaMask로 연결'}</span>
          </button>
        )}

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-700"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-crypto-card text-gray-400">또는</span>
          </div>
        </div>

        {!showManual ? (
          <button
            onClick={() => setShowManual(true)}
            className="w-full px-4 py-3 border border-gray-600 rounded-lg hover:bg-gray-700 transition"
          >
            주소 직접 입력
          </button>
        ) : (
          <div className="space-y-3">
            <input
              type="text"
              value={inputAddress}
              onChange={(e) => setInputAddress(e.target.value)}
              placeholder="0x..."
              className="w-full px-4 py-3 bg-crypto-dark border border-gray-700 rounded-lg focus:border-crypto-blue outline-none"
            />
            <div className="flex gap-2">
              <button
                onClick={() => setShowManual(false)}
                className="flex-1 px-4 py-2 border border-gray-600 rounded-lg hover:bg-gray-700 transition"
              >
                취소
              </button>
              <button
                onClick={handleManualConnect}
                disabled={!inputAddress.match(/^0x[a-fA-F0-9]{40}$/)}
                className="flex-1 px-4 py-2 bg-crypto-blue rounded-lg hover:opacity-90 transition disabled:opacity-50"
              >
                연결
              </button>
            </div>
          </div>
        )}

        {wallet.error && (
          <p className="text-red-400 text-sm">{wallet.error}</p>
        )}
      </div>
    </div>
  );
}

// 토큰 목록 컴포넌트
function TokenList({ tokens }: { tokens: any[] }) {
  return (
    <div className="card">
      <h3 className="text-lg font-semibold mb-4">보유 자산</h3>
      <div className="space-y-3">
        {tokens.map((token, index) => (
          <div
            key={token.address || index}
            className="flex items-center justify-between p-3 bg-crypto-dark/50 rounded-lg"
          >
            <div className="flex items-center gap-3">
              {token.logoUrl ? (
                <img src={token.logoUrl} alt={token.symbol} className="w-8 h-8 rounded-full" />
              ) : (
                <div className="w-8 h-8 bg-gray-600 rounded-full flex items-center justify-center text-xs">
                  {token.symbol.slice(0, 2)}
                </div>
              )}
              <div>
                <p className="font-medium">{token.symbol}</p>
                <p className="text-sm text-gray-400">{token.balance.toFixed(4)}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-medium">{formatUsd(token.balanceUsd)}</p>
              <p className={`text-sm ${token.priceChange24h >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {token.priceChange24h >= 0 ? '+' : ''}{token.priceChange24h.toFixed(2)}%
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// 트랜잭션 히스토리 컴포넌트
function TransactionHistory({ transactions }: { transactions: any[] }) {
  const typeLabels: Record<string, string> = {
    SEND: '전송',
    RECEIVE: '수신',
    SWAP: '스왑',
    APPROVE: '승인',
    CONTRACT: '컨트랙트',
  };

  const typeColors: Record<string, string> = {
    SEND: 'text-red-400',
    RECEIVE: 'text-green-400',
    SWAP: 'text-blue-400',
    APPROVE: 'text-yellow-400',
    CONTRACT: 'text-purple-400',
  };

  return (
    <div className="card">
      <h3 className="text-lg font-semibold mb-4">최근 트랜잭션</h3>
      <div className="space-y-2">
        {transactions.slice(0, 10).map((tx) => (
          <div
            key={tx.hash}
            className="flex items-center justify-between p-3 bg-crypto-dark/50 rounded-lg"
          >
            <div className="flex items-center gap-3">
              <span className={`text-lg ${typeColors[tx.type] || 'text-gray-400'}`}>
                {tx.type === 'RECEIVE' ? '↓' : tx.type === 'SEND' ? '↑' : '↔'}
              </span>
              <div>
                <p className="font-medium">{typeLabels[tx.type] || tx.type}</p>
                <p className="text-xs text-gray-500">{formatTime(tx.timestamp)}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-mono text-sm">
                {tx.value.toFixed(4)} {tx.token}
              </p>
              <a
                href={`https://etherscan.io/tx/${tx.hash}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-crypto-blue hover:underline"
              >
                보기
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// 최적화 제안 컴포넌트
function OptimizationSuggestions({ suggestions }: { suggestions: any[] }) {
  const priorityColors = {
    HIGH: 'border-red-500/50 bg-red-500/10',
    MEDIUM: 'border-yellow-500/50 bg-yellow-500/10',
    LOW: 'border-blue-500/50 bg-blue-500/10',
  };

  const typeIcons = {
    DIVERSIFY: '🎯',
    REBALANCE: '⚖️',
    REDUCE_RISK: '🛡️',
    INCREASE_YIELD: '📈',
  };

  if (suggestions.length === 0) {
    return (
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">포트폴리오 제안</h3>
        <p className="text-gray-400 text-center py-6">
          현재 특별한 최적화 제안이 없습니다.
        </p>
      </div>
    );
  }

  return (
    <div className="card">
      <h3 className="text-lg font-semibold mb-4">포트폴리오 제안</h3>
      <div className="space-y-3">
        {suggestions.map((suggestion, index) => (
          <div
            key={index}
            className={`p-4 rounded-lg border ${priorityColors[suggestion.priority as keyof typeof priorityColors]}`}
          >
            <div className="flex items-start gap-3">
              <span className="text-2xl">
                {typeIcons[suggestion.type as keyof typeof typeIcons] || '💡'}
              </span>
              <div>
                <h4 className="font-medium">{suggestion.title}</h4>
                <p className="text-sm text-gray-400 mt-1">{suggestion.description}</p>
                <ul className="mt-2 space-y-1">
                  {suggestion.actions.map((action: string, i: number) => (
                    <li key={i} className="text-sm text-gray-300 flex items-center gap-2">
                      <span className="text-crypto-blue">•</span>
                      {action}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// 메인 포트폴리오 대시보드
function PortfolioDashboard({ address }: { address: string }) {
  const { data: portfolio, isLoading, error } = usePortfolio(address);
  const { data: analysis } = usePortfolioAnalysis(address);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loading />
      </div>
    );
  }

  if (error || !portfolio) {
    return (
      <div className="card text-center py-12">
        <p className="text-gray-400">포트폴리오를 불러올 수 없습니다.</p>
      </div>
    );
  }

  // 파이 차트 데이터
  const pieData = portfolio.tokens
    .filter(t => t.balanceUsd > 0)
    .slice(0, 6)
    .map(t => ({
      name: t.symbol,
      value: t.balanceUsd,
    }));

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <div className="card">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="text-gray-400 text-sm">총 자산</p>
            <h2 className="text-3xl font-bold">{formatUsd(portfolio.totalValueUsd)}</h2>
            <p className={`text-sm ${portfolio.totalChange24hPercent >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {portfolio.totalChange24hPercent >= 0 ? '+' : ''}
              {formatUsd(portfolio.totalChange24h)} ({portfolio.totalChange24hPercent.toFixed(2)}%) 24h
            </p>
          </div>

          {/* PnL */}
          <div className="flex gap-6">
            <div>
              <p className="text-gray-400 text-sm">미실현 손익</p>
              <p className={`text-lg font-bold ${portfolio.pnl.unrealized >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {portfolio.pnl.unrealized >= 0 ? '+' : ''}{formatUsd(portfolio.pnl.unrealized)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 그리드 레이아웃 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 메인 콘텐츠 */}
        <div className="lg:col-span-2 space-y-6">
          {/* 자산 배분 차트 */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">자산 배분</h3>
            <div className="flex items-center gap-6">
              <div className="w-48 h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {pieData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value: number) => formatUsd(value)}
                      contentStyle={{
                        backgroundColor: '#1a1b23',
                        border: '1px solid #2a2b35',
                        borderRadius: '8px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex-1 space-y-2">
                {pieData.map((item, index) => (
                  <div key={item.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: COLORS[index % COLORS.length] }}
                      />
                      <span className="text-sm">{item.name}</span>
                    </div>
                    <span className="text-sm text-gray-400">{formatUsd(item.value)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 토큰 목록 */}
          <TokenList tokens={portfolio.tokens} />
        </div>

        {/* 사이드바 */}
        <div className="space-y-6">
          {/* 최적화 제안 */}
          {analysis && <OptimizationSuggestions suggestions={analysis.suggestions} />}

          {/* 트랜잭션 히스토리 */}
          <TransactionHistory transactions={portfolio.recentTransactions} />
        </div>
      </div>
    </div>
  );
}

export function Portfolio() {
  const wallet = useWallet();
  const manualWallet = useManualWallet();

  const connectedAddress = wallet.address || manualWallet.address;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">포트폴리오</h1>
        {connectedAddress && <WalletConnect />}
      </div>

      {connectedAddress ? (
        <PortfolioDashboard address={connectedAddress} />
      ) : (
        <WalletConnect />
      )}
    </div>
  );
}
