import { useState } from 'react';
import { useTrendingTokens, useNewPairs, useTokenSecurity } from '../hooks/useDegen';
import { Loading } from '../components/common/Loading';

function formatNumber(num: number): string {
  if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`;
  if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`;
  if (num >= 1e3) return `$${(num / 1e3).toFixed(1)}K`;
  return `$${num.toFixed(0)}`;
}

function formatPrice(price: number): string {
  if (price >= 1) return `$${price.toFixed(4)}`;
  if (price >= 0.0001) return `$${price.toFixed(6)}`;
  return `$${price.toExponential(2)}`;
}

function timeAgo(timestamp: number): string {
  const now = Date.now();
  const diff = now - timestamp;
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(hours / 24);

  if (days > 0) return `${days}일 전`;
  if (hours > 0) return `${hours}시간 전`;
  return '방금 전';
}

const CHAINS = [
  { id: 'solana', name: 'Solana' },
  { id: 'ethereum', name: 'Ethereum' },
  { id: 'base', name: 'Base' },
  { id: 'bsc', name: 'BSC' },
  { id: 'arbitrum', name: 'Arbitrum' },
  { id: 'polygon', name: 'Polygon' },
  { id: 'optimism', name: 'Optimism' },
];

const RISK_COLORS: Record<string, string> = {
  SAFE: 'bg-green-500/20 text-green-400',
  LOW: 'bg-blue-500/20 text-blue-400',
  MEDIUM: 'bg-yellow-500/20 text-yellow-400',
  HIGH: 'bg-orange-500/20 text-orange-400',
  SCAM: 'bg-red-500/20 text-red-400',
  UNKNOWN: 'bg-gray-500/20 text-gray-400',
};

function SecurityCheck({ chain, address }: { chain: string; address: string }) {
  const { data, isLoading } = useTokenSecurity(chain, address);

  if (isLoading) return <span className="text-gray-400 text-xs">검사 중...</span>;
  if (!data) return null;

  return (
    <div className="mt-2 space-y-1">
      <span className={`text-xs px-2 py-0.5 rounded ${RISK_COLORS[data.riskLevel]}`}>
        {data.riskLevel === 'SAFE' && '안전'}
        {data.riskLevel === 'LOW' && '저위험'}
        {data.riskLevel === 'MEDIUM' && '주의'}
        {data.riskLevel === 'HIGH' && '고위험'}
        {data.riskLevel === 'SCAM' && '스캠'}
        {data.riskLevel === 'UNKNOWN' && '미확인'}
      </span>
      {data.riskFactors && data.riskFactors.length > 0 && (
        <div className="text-xs text-gray-400">
          {data.riskFactors.slice(0, 2).join(' | ')}
        </div>
      )}
    </div>
  );
}

export function TokenScanner() {
  const [selectedChain, setSelectedChain] = useState('solana');
  const [view, setView] = useState<'trending' | 'new'>('trending');

  const { data: trendingTokens, isLoading: loadingTrending } = useTrendingTokens(
    view === 'trending' ? selectedChain : undefined
  );
  const { data: newPairs, isLoading: loadingNew } = useNewPairs(
    view === 'new' ? selectedChain : ''
  );

  const tokens = view === 'trending' ? trendingTokens : newPairs;
  const isLoading = view === 'trending' ? loadingTrending : loadingNew;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white mb-2">토큰 스캐너</h1>
        <p className="text-gray-400">
          신규 토큰 발견 및 보안 분석. 허니팟, 러그풀 위험을 확인하세요.
        </p>
      </div>

      {/* 필터 */}
      <div className="flex flex-wrap items-center gap-4">
        {/* 뷰 선택 */}
        <div className="flex space-x-1">
          <button
            onClick={() => setView('trending')}
            className={`px-4 py-2 text-sm rounded-lg transition-colors ${
              view === 'trending'
                ? 'bg-crypto-primary text-white'
                : 'bg-crypto-card text-gray-400 hover:text-white'
            }`}
          >
            트렌딩
          </button>
          <button
            onClick={() => setView('new')}
            className={`px-4 py-2 text-sm rounded-lg transition-colors ${
              view === 'new'
                ? 'bg-crypto-primary text-white'
                : 'bg-crypto-card text-gray-400 hover:text-white'
            }`}
          >
            신규 페어
          </button>
        </div>

        {/* 체인 선택 */}
        <select
          value={selectedChain}
          onChange={e => setSelectedChain(e.target.value)}
          className="bg-crypto-card border border-crypto-border rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-crypto-primary"
        >
          {CHAINS.map(chain => (
            <option key={chain.id} value={chain.id}>
              {chain.name}
            </option>
          ))}
        </select>
      </div>

      {/* 경고 */}
      <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
        <p className="text-red-400 text-sm">
          ⚠️ 신규 토큰은 매우 위험합니다. 투자 전 반드시 DYOR(직접 조사)하세요.
          보안 체크는 참고용이며 100% 정확하지 않습니다.
        </p>
      </div>

      {/* 토큰 목록 */}
      {isLoading ? (
        <Loading />
      ) : !tokens || tokens.length === 0 ? (
        <div className="card text-center text-gray-400 py-12">
          토큰 데이터가 없습니다.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {tokens.map((token: any, index: number) => (
            <div
              key={`${token.address}-${index}`}
              className="card hover:border-crypto-primary/50 transition-colors"
            >
              {/* 헤더 */}
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-bold text-white">{token.symbol}</h3>
                  <p className="text-sm text-gray-400 truncate max-w-[150px]">
                    {token.name}
                  </p>
                </div>
                <div className="text-right">
                  <div className="font-mono text-white">{formatPrice(token.price)}</div>
                  <div
                    className={`text-sm ${
                      token.priceChange24h >= 0 ? 'price-up' : 'price-down'
                    }`}
                  >
                    {token.priceChange24h >= 0 ? '+' : ''}
                    {token.priceChange24h?.toFixed(2) || 0}%
                  </div>
                </div>
              </div>

              {/* 메트릭 */}
              <div className="grid grid-cols-2 gap-2 mb-3 text-sm">
                <div>
                  <span className="text-gray-400">유동성: </span>
                  <span className="text-white">{formatNumber(token.liquidity || 0)}</span>
                </div>
                <div>
                  <span className="text-gray-400">24h 볼륨: </span>
                  <span className="text-white">{formatNumber(token.volume24h || 0)}</span>
                </div>
                <div>
                  <span className="text-gray-400">FDV: </span>
                  <span className="text-white">{formatNumber(token.fdv || 0)}</span>
                </div>
                <div>
                  <span className="text-gray-400">생성: </span>
                  <span className="text-white">
                    {token.pairCreatedAt ? timeAgo(token.pairCreatedAt) : '-'}
                  </span>
                </div>
              </div>

              {/* 체인 & DEX */}
              <div className="flex items-center space-x-2 mb-3">
                <span className="text-xs px-2 py-0.5 rounded bg-crypto-border text-gray-300">
                  {token.chain}
                </span>
                {token.dexId && (
                  <span className="text-xs px-2 py-0.5 rounded bg-crypto-border text-gray-300">
                    {token.dexId}
                  </span>
                )}
              </div>

              {/* 보안 체크 */}
              <SecurityCheck chain={token.chain} address={token.address} />

              {/* 링크 */}
              <div className="flex space-x-2 mt-3 pt-3 border-t border-crypto-border/50">
                <a
                  href={`https://dexscreener.com/${token.chain}/${token.pairAddress || token.address}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary text-xs flex-1 text-center"
                >
                  DexScreener
                </a>
                {token.chain === 'ethereum' && (
                  <a
                    href={`https://etherscan.io/token/${token.address}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary text-xs flex-1 text-center"
                  >
                    Etherscan
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
