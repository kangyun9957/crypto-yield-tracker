import { useState } from 'react';
import { useResearchReport, useResearchCompare } from '../hooks/useResearch';
import { Loading } from '../components/common/Loading';
import { ScoreOverview } from '../components/research/ScoreOverview';
import { CategoryScores } from '../components/research/CategoryScores';
import { InsightsPanel } from '../components/research/InsightsPanel';
import { OutlookSection } from '../components/research/OutlookSection';

// Coin categories for organized selection
const coinCategories = [
  {
    name: 'Layer 1',
    coins: [
      { id: 'bitcoin', symbol: 'BTC', name: 'Bitcoin' },
      { id: 'ethereum', symbol: 'ETH', name: 'Ethereum' },
      { id: 'solana', symbol: 'SOL', name: 'Solana' },
      { id: 'cardano', symbol: 'ADA', name: 'Cardano' },
      { id: 'avalanche-2', symbol: 'AVAX', name: 'Avalanche' },
      { id: 'polkadot', symbol: 'DOT', name: 'Polkadot' },
      { id: 'near', symbol: 'NEAR', name: 'NEAR Protocol' },
      { id: 'cosmos', symbol: 'ATOM', name: 'Cosmos' },
      { id: 'algorand', symbol: 'ALGO', name: 'Algorand' },
      { id: 'aptos', symbol: 'APT', name: 'Aptos' },
      { id: 'sui', symbol: 'SUI', name: 'Sui' },
      { id: 'internet-computer', symbol: 'ICP', name: 'Internet Computer' },
      { id: 'toncoin', symbol: 'TON', name: 'Toncoin' },
      { id: 'kaspa', symbol: 'KAS', name: 'Kaspa' },
      { id: 'sei-network', symbol: 'SEI', name: 'Sei' },
      { id: 'injective-protocol', symbol: 'INJ', name: 'Injective' },
      { id: 'fantom', symbol: 'FTM', name: 'Fantom' },
      { id: 'hedera-hashgraph', symbol: 'HBAR', name: 'Hedera' },
      { id: 'tezos', symbol: 'XTZ', name: 'Tezos' },
      { id: 'flow', symbol: 'FLOW', name: 'Flow' },
    ],
  },
  {
    name: 'Layer 2',
    coins: [
      { id: 'matic-network', symbol: 'MATIC', name: 'Polygon' },
      { id: 'arbitrum', symbol: 'ARB', name: 'Arbitrum' },
      { id: 'optimism', symbol: 'OP', name: 'Optimism' },
      { id: 'starknet', symbol: 'STRK', name: 'Starknet' },
      { id: 'immutable-x', symbol: 'IMX', name: 'Immutable X' },
      { id: 'mantle', symbol: 'MNT', name: 'Mantle' },
      { id: 'metis-token', symbol: 'METIS', name: 'Metis' },
      { id: 'skale', symbol: 'SKL', name: 'SKALE' },
      { id: 'loopring', symbol: 'LRC', name: 'Loopring' },
      { id: 'zksync', symbol: 'ZK', name: 'zkSync' },
    ],
  },
  {
    name: 'DeFi',
    coins: [
      { id: 'uniswap', symbol: 'UNI', name: 'Uniswap' },
      { id: 'aave', symbol: 'AAVE', name: 'Aave' },
      { id: 'chainlink', symbol: 'LINK', name: 'Chainlink' },
      { id: 'maker', symbol: 'MKR', name: 'Maker' },
      { id: 'lido-dao', symbol: 'LDO', name: 'Lido DAO' },
      { id: 'curve-dao-token', symbol: 'CRV', name: 'Curve' },
      { id: 'compound-governance-token', symbol: 'COMP', name: 'Compound' },
      { id: 'synthetix-network-token', symbol: 'SNX', name: 'Synthetix' },
      { id: 'sushi', symbol: 'SUSHI', name: 'SushiSwap' },
      { id: '1inch', symbol: '1INCH', name: '1inch' },
      { id: 'pancakeswap-token', symbol: 'CAKE', name: 'PancakeSwap' },
      { id: 'gmx', symbol: 'GMX', name: 'GMX' },
      { id: 'dydx', symbol: 'DYDX', name: 'dYdX' },
      { id: 'pendle', symbol: 'PENDLE', name: 'Pendle' },
      { id: 'jupiter-exchange-solana', symbol: 'JUP', name: 'Jupiter' },
      { id: 'raydium', symbol: 'RAY', name: 'Raydium' },
      { id: 'orca', symbol: 'ORCA', name: 'Orca' },
      { id: 'convex-finance', symbol: 'CVX', name: 'Convex Finance' },
      { id: 'yearn-finance', symbol: 'YFI', name: 'Yearn Finance' },
      { id: 'frax-share', symbol: 'FXS', name: 'Frax Share' },
      { id: 'ribbon-finance', symbol: 'RBN', name: 'Ribbon Finance' },
      { id: 'balancer', symbol: 'BAL', name: 'Balancer' },
      { id: 'rocket-pool', symbol: 'RPL', name: 'Rocket Pool' },
      { id: 'ethena', symbol: 'ENA', name: 'Ethena' },
      { id: 'ondo-finance', symbol: 'ONDO', name: 'Ondo Finance' },
    ],
  },
  {
    name: 'AI & Data',
    coins: [
      { id: 'render-token', symbol: 'RNDR', name: 'Render' },
      { id: 'fetch-ai', symbol: 'FET', name: 'Fetch.ai' },
      { id: 'singularitynet', symbol: 'AGIX', name: 'SingularityNET' },
      { id: 'ocean-protocol', symbol: 'OCEAN', name: 'Ocean Protocol' },
      { id: 'the-graph', symbol: 'GRT', name: 'The Graph' },
      { id: 'akash-network', symbol: 'AKT', name: 'Akash Network' },
      { id: 'bittensor', symbol: 'TAO', name: 'Bittensor' },
      { id: 'worldcoin-wld', symbol: 'WLD', name: 'Worldcoin' },
      { id: 'arkham', symbol: 'ARKM', name: 'Arkham' },
      { id: 'oasis-network', symbol: 'ROSE', name: 'Oasis Network' },
      { id: 'numeraire', symbol: 'NMR', name: 'Numeraire' },
      { id: 'phala', symbol: 'PHA', name: 'Phala Network' },
      { id: 'vectorspace', symbol: 'VXV', name: 'Vectorspace AI' },
      { id: 'cortex', symbol: 'CTXC', name: 'Cortex' },
      { id: 'nosana', symbol: 'NOS', name: 'Nosana' },
    ],
  },
  {
    name: 'Gaming & NFT',
    coins: [
      { id: 'the-sandbox', symbol: 'SAND', name: 'The Sandbox' },
      { id: 'decentraland', symbol: 'MANA', name: 'Decentraland' },
      { id: 'axie-infinity', symbol: 'AXS', name: 'Axie Infinity' },
      { id: 'gala', symbol: 'GALA', name: 'Gala' },
      { id: 'enjincoin', symbol: 'ENJ', name: 'Enjin Coin' },
      { id: 'illuvium', symbol: 'ILV', name: 'Illuvium' },
      { id: 'stepn', symbol: 'GMT', name: 'STEPN' },
      { id: 'magic', symbol: 'MAGIC', name: 'Magic' },
      { id: 'apecoin', symbol: 'APE', name: 'ApeCoin' },
      { id: 'blur', symbol: 'BLUR', name: 'Blur' },
      { id: 'echelon-prime', symbol: 'PRIME', name: 'Echelon Prime' },
      { id: 'ronin', symbol: 'RON', name: 'Ronin' },
      { id: 'superfarm', symbol: 'SUPER', name: 'SuperVerse' },
      { id: 'gods-unchained', symbol: 'GODS', name: 'Gods Unchained' },
      { id: 'bigtime', symbol: 'BIGTIME', name: 'Big Time' },
    ],
  },
  {
    name: 'Infrastructure',
    coins: [
      { id: 'filecoin', symbol: 'FIL', name: 'Filecoin' },
      { id: 'arweave', symbol: 'AR', name: 'Arweave' },
      { id: 'theta-token', symbol: 'THETA', name: 'Theta Network' },
      { id: 'helium', symbol: 'HNT', name: 'Helium' },
      { id: 'storj', symbol: 'STORJ', name: 'Storj' },
      { id: 'siacoin', symbol: 'SC', name: 'Siacoin' },
      { id: 'livepeer', symbol: 'LPT', name: 'Livepeer' },
      { id: 'audius', symbol: 'AUDIO', name: 'Audius' },
      { id: 'pocket-network', symbol: 'POKT', name: 'Pocket Network' },
      { id: 'band-protocol', symbol: 'BAND', name: 'Band Protocol' },
      { id: 'api3', symbol: 'API3', name: 'API3' },
      { id: 'ankr', symbol: 'ANKR', name: 'Ankr' },
      { id: 'covalent', symbol: 'CQT', name: 'Covalent' },
      { id: 'mask-network', symbol: 'MASK', name: 'Mask Network' },
      { id: 'iotex', symbol: 'IOTX', name: 'IoTeX' },
    ],
  },
  {
    name: 'Meme',
    coins: [
      { id: 'dogecoin', symbol: 'DOGE', name: 'Dogecoin' },
      { id: 'shiba-inu', symbol: 'SHIB', name: 'Shiba Inu' },
      { id: 'pepe', symbol: 'PEPE', name: 'Pepe' },
      { id: 'bonk', symbol: 'BONK', name: 'Bonk' },
      { id: 'floki', symbol: 'FLOKI', name: 'Floki' },
      { id: 'dogwifcoin', symbol: 'WIF', name: 'dogwifhat' },
      { id: 'brett', symbol: 'BRETT', name: 'Brett' },
      { id: 'book-of-meme', symbol: 'BOME', name: 'Book of Meme' },
      { id: 'memecoin-2', symbol: 'MEME', name: 'Memecoin' },
      { id: 'cat-in-a-dogs-world', symbol: 'MEW', name: 'cat in a dogs world' },
      { id: 'popcat', symbol: 'POPCAT', name: 'Popcat' },
      { id: 'mog-coin', symbol: 'MOG', name: 'Mog Coin' },
      { id: 'turbo', symbol: 'TURBO', name: 'Turbo' },
      { id: 'coq-inu', symbol: 'COQ', name: 'Coq Inu' },
      { id: 'myro', symbol: 'MYRO', name: 'Myro' },
    ],
  },
  {
    name: 'Stablecoins & LST',
    coins: [
      { id: 'tether', symbol: 'USDT', name: 'Tether' },
      { id: 'usd-coin', symbol: 'USDC', name: 'USD Coin' },
      { id: 'dai', symbol: 'DAI', name: 'Dai' },
      { id: 'first-digital-usd', symbol: 'FDUSD', name: 'First Digital USD' },
      { id: 'frax', symbol: 'FRAX', name: 'Frax' },
      { id: 'true-usd', symbol: 'TUSD', name: 'TrueUSD' },
      { id: 'staked-ether', symbol: 'stETH', name: 'Lido Staked ETH' },
      { id: 'rocket-pool-eth', symbol: 'rETH', name: 'Rocket Pool ETH' },
      { id: 'coinbase-wrapped-staked-eth', symbol: 'cbETH', name: 'Coinbase Wrapped Staked ETH' },
      { id: 'wrapped-steth', symbol: 'wstETH', name: 'Wrapped stETH' },
      { id: 'marinade-staked-sol', symbol: 'mSOL', name: 'Marinade Staked SOL' },
      { id: 'jito-staked-sol', symbol: 'JitoSOL', name: 'Jito Staked SOL' },
    ],
  },
  {
    name: 'Exchange Tokens',
    coins: [
      { id: 'binancecoin', symbol: 'BNB', name: 'BNB' },
      { id: 'crypto-com-chain', symbol: 'CRO', name: 'Cronos' },
      { id: 'okb', symbol: 'OKB', name: 'OKB' },
      { id: 'kucoin-shares', symbol: 'KCS', name: 'KuCoin Token' },
      { id: 'leo-token', symbol: 'LEO', name: 'LEO Token' },
      { id: 'bitget-token', symbol: 'BGB', name: 'Bitget Token' },
      { id: 'gate', symbol: 'GT', name: 'GateToken' },
      { id: 'mx-token', symbol: 'MX', name: 'MX Token' },
      { id: 'huobi-token', symbol: 'HT', name: 'Huobi Token' },
    ],
  },
  {
    name: 'Privacy & Others',
    coins: [
      { id: 'monero', symbol: 'XMR', name: 'Monero' },
      { id: 'zcash', symbol: 'ZEC', name: 'Zcash' },
      { id: 'dash', symbol: 'DASH', name: 'Dash' },
      { id: 'secret', symbol: 'SCRT', name: 'Secret' },
      { id: 'horizen', symbol: 'ZEN', name: 'Horizen' },
      { id: 'litecoin', symbol: 'LTC', name: 'Litecoin' },
      { id: 'bitcoin-cash', symbol: 'BCH', name: 'Bitcoin Cash' },
      { id: 'ripple', symbol: 'XRP', name: 'XRP' },
      { id: 'stellar', symbol: 'XLM', name: 'Stellar' },
      { id: 'vechain', symbol: 'VET', name: 'VeChain' },
      { id: 'quant-network', symbol: 'QNT', name: 'Quant' },
      { id: 'elrond-erd-2', symbol: 'EGLD', name: 'MultiversX' },
      { id: 'thorchain', symbol: 'RUNE', name: 'THORChain' },
      { id: 'kava', symbol: 'KAVA', name: 'Kava' },
      { id: 'zilliqa', symbol: 'ZIL', name: 'Zilliqa' },
    ],
  },
];

// All coins flattened for search
const allCoins = coinCategories.flatMap(cat => cat.coins);

export function Research() {
  const [searchInput, setSearchInput] = useState('');
  const [selectedCoin, setSelectedCoin] = useState<string | undefined>();
  const [compareMode, setCompareMode] = useState(false);
  const [selectedForCompare, setSelectedForCompare] = useState<string[]>([]);

  const { data, isLoading, error } = useResearchReport(selectedCoin);
  const compareMutation = useResearchCompare();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      setSelectedCoin(searchInput.trim().toLowerCase());
      setSearchInput('');
    }
  };

  const handleQuickSelect = (coinId: string) => {
    if (compareMode) {
      setSelectedForCompare((prev) => {
        if (prev.includes(coinId)) {
          return prev.filter((id) => id !== coinId);
        }
        if (prev.length >= 5) {
          return prev;
        }
        return [...prev, coinId];
      });
    } else {
      setSelectedCoin(coinId);
    }
  };

  const handleCompare = () => {
    if (selectedForCompare.length >= 2) {
      compareMutation.mutate(selectedForCompare);
    }
  };

  const report = data?.json;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Research Analyst</h1>
          <p className="text-gray-400 mt-1">
            크립토 자산의 기술적 분석, 토크노믹스, 온체인, 펀더멘탈을 종합 분석합니다
          </p>
        </div>
        <button
          onClick={() => {
            setCompareMode(!compareMode);
            setSelectedForCompare([]);
          }}
          className={`px-4 py-2 rounded-lg font-medium transition ${
            compareMode
              ? 'bg-purple-600 text-white'
              : 'bg-crypto-card border border-crypto-border text-gray-300 hover:bg-gray-700'
          }`}
        >
          {compareMode ? '비교 모드 ON' : '비교하기'}
        </button>
      </div>

      {/* Search Bar */}
      <form onSubmit={handleSearch} className="flex gap-4">
        <div className="flex-1 relative">
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="코인 ID 입력 (예: bitcoin, ethereum, solana)"
            className="w-full px-4 py-3 bg-crypto-card border border-crypto-border rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-purple-500"
          />
        </div>
        <button
          type="submit"
          className="px-6 py-3 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 transition"
        >
          분석하기
        </button>
      </form>

      {/* Quick Selection by Category */}
      <div className="bg-crypto-card border border-crypto-border rounded-xl p-4 max-h-[500px] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-medium text-gray-400">
            {compareMode ? `비교할 코인 선택 (${selectedForCompare.length}/5)` : '코인 선택'}
          </h3>
          <span className="text-xs text-gray-500">{allCoins.length}개 코인</span>
        </div>
        <div className="space-y-4">
          {coinCategories.map((category) => (
            <div key={category.name}>
              <h4 className="text-xs font-semibold text-purple-400 mb-2 uppercase tracking-wide">
                {category.name}
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {category.coins.map((coin) => {
                  const isSelected = compareMode
                    ? selectedForCompare.includes(coin.id)
                    : selectedCoin === coin.id;

                  return (
                    <button
                      key={coin.id}
                      onClick={() => handleQuickSelect(coin.id)}
                      title={coin.name}
                      className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition ${
                        isSelected
                          ? 'bg-purple-600 text-white'
                          : 'bg-gray-700/50 text-gray-300 hover:bg-gray-600 hover:text-white'
                      }`}
                    >
                      {coin.symbol}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Compare Button */}
        {compareMode && selectedForCompare.length >= 2 && (
          <div className="mt-4 flex justify-end">
            <button
              onClick={handleCompare}
              disabled={compareMutation.isPending}
              className="px-6 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition disabled:opacity-50"
            >
              {compareMutation.isPending ? '분석 중...' : `${selectedForCompare.length}개 코인 비교 분석`}
            </button>
          </div>
        )}
      </div>

      {/* Compare Results */}
      {compareMutation.data && (
        <div className="bg-crypto-card border border-crypto-border rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4">비교 분석 결과</h3>

          {/* Summary */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4">
              <p className="text-gray-400 text-sm">최고 점수</p>
              <p className="text-2xl font-bold text-green-400">
                {compareMutation.data.comparison.highest.coinId.toUpperCase()}
              </p>
              <p className="text-green-400">{compareMutation.data.comparison.highest.score}점</p>
            </div>
            <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
              <p className="text-gray-400 text-sm">최저 점수</p>
              <p className="text-2xl font-bold text-red-400">
                {compareMutation.data.comparison.lowest.coinId.toUpperCase()}
              </p>
              <p className="text-red-400">{compareMutation.data.comparison.lowest.score}점</p>
            </div>
            <div className="bg-gray-500/10 border border-gray-500/30 rounded-lg p-4">
              <p className="text-gray-400 text-sm">평균 점수</p>
              <p className="text-2xl font-bold text-white">
                {compareMutation.data.comparison.averageScore}점
              </p>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left text-gray-400 text-sm border-b border-crypto-border">
                  <th className="pb-3">코인</th>
                  <th className="pb-3">총점</th>
                  <th className="pb-3">등급</th>
                  <th className="pb-3">TA</th>
                  <th className="pb-3">Tokenomics</th>
                  <th className="pb-3">On-chain</th>
                  <th className="pb-3">Fundamentals</th>
                  <th className="pb-3">단기</th>
                  <th className="pb-3">중기</th>
                  <th className="pb-3">장기</th>
                </tr>
              </thead>
              <tbody className="text-white">
                {compareMutation.data.coins.map((coin) => (
                  <tr key={coin.coinId} className="border-b border-crypto-border/50">
                    <td className="py-3">
                      <div className="flex items-center gap-2">
                        <img src={coin.image} alt={coin.name} className="w-6 h-6 rounded-full" />
                        <span>{coin.symbol}</span>
                      </div>
                    </td>
                    <td className="py-3 font-semibold">{coin.totalScore}</td>
                    <td className="py-3">
                      <span className={`px-2 py-1 rounded text-sm ${
                        coin.grade.startsWith('A') ? 'bg-green-500/20 text-green-400' :
                        coin.grade.startsWith('B') ? 'bg-blue-500/20 text-blue-400' :
                        coin.grade.startsWith('C') ? 'bg-yellow-500/20 text-yellow-400' :
                        'bg-red-500/20 text-red-400'
                      }`}>
                        {coin.grade}
                      </span>
                    </td>
                    <td className="py-3">{coin.scores.technicalAnalysis.total.toFixed(1)}</td>
                    <td className="py-3">{coin.scores.tokenomics.total.toFixed(1)}</td>
                    <td className="py-3">{coin.scores.onChain.total.toFixed(1)}</td>
                    <td className="py-3">{coin.scores.fundamentals.total.toFixed(1)}</td>
                    <td className="py-3">
                      <span className={coin.outlook.shortTerm.bias === 'bullish' ? 'text-green-400' : coin.outlook.shortTerm.bias === 'bearish' ? 'text-red-400' : 'text-yellow-400'}>
                        {coin.outlook.shortTerm.bias === 'bullish' ? '🟢' : coin.outlook.shortTerm.bias === 'bearish' ? '🔴' : '🟡'}
                      </span>
                    </td>
                    <td className="py-3">
                      <span className={coin.outlook.midTerm.bias === 'bullish' ? 'text-green-400' : coin.outlook.midTerm.bias === 'bearish' ? 'text-red-400' : 'text-yellow-400'}>
                        {coin.outlook.midTerm.bias === 'bullish' ? '🟢' : coin.outlook.midTerm.bias === 'bearish' ? '🔴' : '🟡'}
                      </span>
                    </td>
                    <td className="py-3">
                      <span className={coin.outlook.longTerm.bias === 'bullish' ? 'text-green-400' : coin.outlook.longTerm.bias === 'bearish' ? 'text-red-400' : 'text-yellow-400'}>
                        {coin.outlook.longTerm.bias === 'bullish' ? '🟢' : coin.outlook.longTerm.bias === 'bearish' ? '🔴' : '🟡'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Loading */}
      {isLoading && (
        <div className="flex justify-center py-12">
          <Loading />
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-6 text-center">
          <p className="text-red-400">분석에 실패했습니다</p>
          <p className="text-gray-400 text-sm mt-1">
            코인 ID가 올바른지 확인해주세요 (예: bitcoin, ethereum)
          </p>
        </div>
      )}

      {/* Report */}
      {report && !compareMode && (
        <div className="space-y-6">
          {/* Score Overview */}
          <ScoreOverview report={report} />

          {/* Category Scores */}
          <CategoryScores scores={report.scores} />

          {/* Insights & Risks */}
          <InsightsPanel
            insights={report.insights}
            risks={report.risks}
            keyPriceDrivers={report.keyPriceDrivers}
          />

          {/* Outlook & Peer Comparison */}
          <OutlookSection
            outlook={report.outlook}
            peerComparison={report.peerComparison}
          />

          {/* Raw Data */}
          <div className="bg-crypto-card border border-crypto-border rounded-xl p-4">
            <h3 className="text-lg font-semibold text-white mb-4">원시 데이터</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <span className="text-gray-400">시가총액</span>
                <p className="text-white font-medium">
                  ${(report.rawData.marketCap / 1e9).toFixed(2)}B
                </p>
              </div>
              <div>
                <span className="text-gray-400">24h 거래량</span>
                <p className="text-white font-medium">
                  ${(report.rawData.volume24h / 1e9).toFixed(2)}B
                </p>
              </div>
              <div>
                <span className="text-gray-400">ATH</span>
                <p className="text-white font-medium">
                  ${report.rawData.ath.toLocaleString()}
                </p>
              </div>
              <div>
                <span className="text-gray-400">유통량</span>
                <p className="text-white font-medium">
                  {(report.rawData.circulatingSupply / 1e6).toFixed(2)}M
                </p>
              </div>
              <div>
                <span className="text-gray-400">FDV</span>
                <p className="text-white font-medium">
                  ${(report.rawData.fdv / 1e9).toFixed(2)}B
                </p>
              </div>
              <div>
                <span className="text-gray-400">7일 변동</span>
                <p className={report.rawData.priceChange7d >= 0 ? 'text-green-400' : 'text-red-400'}>
                  {report.rawData.priceChange7d >= 0 ? '+' : ''}{report.rawData.priceChange7d.toFixed(2)}%
                </p>
              </div>
              <div>
                <span className="text-gray-400">30일 변동</span>
                <p className={report.rawData.priceChange30d >= 0 ? 'text-green-400' : 'text-red-400'}>
                  {report.rawData.priceChange30d >= 0 ? '+' : ''}{report.rawData.priceChange30d.toFixed(2)}%
                </p>
              </div>
              <div>
                <span className="text-gray-400">MC/FDV</span>
                <p className="text-white font-medium">
                  {((report.rawData.marketCap / report.rawData.fdv) * 100).toFixed(0)}%
                </p>
              </div>
            </div>
          </div>

          {/* Disclaimer */}
          <p className="text-center text-gray-500 text-sm">
            본 리포트는 자동 생성된 분석으로 투자 조언이 아닙니다.
          </p>
        </div>
      )}

      {/* Empty State */}
      {!selectedCoin && !compareMode && !compareMutation.data && (
        <div className="bg-crypto-card border border-crypto-border rounded-xl p-12 text-center">
          <div className="text-6xl mb-4">📊</div>
          <h3 className="text-xl font-semibold text-white mb-2">코인을 선택하세요</h3>
          <p className="text-gray-400">
            위에서 코인을 검색하거나 빠른 선택에서 클릭하여 리서치 리포트를 확인하세요
          </p>
        </div>
      )}
    </div>
  );
}
