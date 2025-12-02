import axios from 'axios';
import NodeCache from 'node-cache';

const cache = new NodeCache({ stdTTL: 300 }); // 5분 캐시

// 주요 거래소 지갑 주소 (이더리움)
const EXCHANGE_WALLETS: Record<string, string[]> = {
  binance: [
    '0x28c6c06298d514db089934071355e5743bf21d60',
    '0x21a31ee1afc51d94c2efccaa2092ad1028285549',
    '0xdfd5293d8e347dfe59e90efd55b2956a1343963d',
    '0x56eddb7aa87536c09ccc2793473599fd21a8b17f',
    '0xf977814e90da44bfa03b6295a0616a897441acec',
  ],
  coinbase: [
    '0x503828976d22510aad0201ac7ec88293211d23da',
    '0xddfabcdc4d8ffc6d5beaf154f18b778f892a0740',
    '0x3cd751e6b0078be393132286c442345e5dc49699',
    '0x71660c4005ba85c37ccec55d0c4493e66fe775d3',
  ],
  kraken: [
    '0x2910543af39aba0cd09dbb2d50200b3e800a63d2',
    '0x0a869d79a7052c7f1b55a8ebabbea3420f0d1e13',
  ],
  okx: [
    '0x6cc5f688a315f3dc28a7781717a9a798a59fda7b',
    '0x98ec059dc3adfbdd63429454aeb0c990fba4a128',
  ],
  bitfinex: [
    '0x1151314c646ce4e0efd76d1af4760ae66a9fe30f',
    '0x742d35cc6634c0532925a3b844bc454e4438f44e',
  ],
  huobi: [
    '0xab5c66752a9e8167967685f1450532fb96d5d24f',
    '0x6748f50f686bfbca6fe8ad62b22228b87f31ff2b',
  ],
  kucoin: [
    '0xf16e9b0d03470827a95cdfd0cb8a8a3b46969b91',
    '0xd6216fc19db775df9774a6e33526131da7d19a2c',
  ],
  bybit: [
    '0xf89d7b9c864f589bbf53a82105107622b35eaa40',
  ],
};

// 모든 거래소 주소 목록
const ALL_EXCHANGE_ADDRESSES = new Set(
  Object.values(EXCHANGE_WALLETS).flat().map(a => a.toLowerCase())
);

// 거래소 이름 조회
function getExchangeName(address: string): string | null {
  const lowerAddress = address.toLowerCase();
  for (const [exchange, addresses] of Object.entries(EXCHANGE_WALLETS)) {
    if (addresses.some(a => a.toLowerCase() === lowerAddress)) {
      return exchange;
    }
  }
  return null;
}

// 거래소 유입/유출 인터페이스
export interface ExchangeFlowData {
  token: string;
  tokenAddress: string;
  timeframe: string;

  // 유입/유출
  inflow: number;
  outflow: number;
  netFlow: number;

  // 거래소별 분석
  exchangeBreakdown: {
    exchange: string;
    inflow: number;
    outflow: number;
    netFlow: number;
  }[];

  // 해석
  interpretation: 'ACCUMULATION' | 'DISTRIBUTION' | 'NEUTRAL';
  pressure: 'BUY_PRESSURE' | 'SELL_PRESSURE' | 'BALANCED';
  signal: string;

  // 히스토리컬 비교
  vs24hAvg: number;
  vs7dAvg: number;

  // 상세 트랜잭션
  recentTransactions: {
    hash: string;
    type: 'INFLOW' | 'OUTFLOW';
    exchange: string;
    amount: number;
    valueUsd: number;
    timestamp: number;
  }[];

  lastUpdated: string;
}

// 토큰 전송 이벤트 조회
async function getTokenTransfers(
  tokenAddress: string,
  limit: number = 100
): Promise<any[]> {
  const apiKey = process.env.ETHERSCAN_API_KEY || '';

  try {
    const response = await axios.get('https://api.etherscan.io/api', {
      params: {
        module: 'account',
        action: 'tokentx',
        contractaddress: tokenAddress,
        page: 1,
        offset: limit,
        sort: 'desc',
        apikey: apiKey,
      },
      timeout: 10000,
    });

    if (response.data.status !== '1') {
      return [];
    }

    return response.data.result;
  } catch (error) {
    console.error('Failed to fetch token transfers:', error);
    return [];
  }
}

// ETH 전송 조회 (특정 거래소)
async function getExchangeEthTransfers(
  exchangeAddress: string,
  limit: number = 50
): Promise<any[]> {
  const apiKey = process.env.ETHERSCAN_API_KEY || '';

  try {
    const response = await axios.get('https://api.etherscan.io/api', {
      params: {
        module: 'account',
        action: 'txlist',
        address: exchangeAddress,
        page: 1,
        offset: limit,
        sort: 'desc',
        apikey: apiKey,
      },
      timeout: 10000,
    });

    if (response.data.status !== '1') {
      return [];
    }

    return response.data.result;
  } catch (error) {
    console.error(`Failed to fetch ETH transfers for ${exchangeAddress}:`, error);
    return [];
  }
}

// 거래소 유입/유출 분석
export async function analyzeExchangeFlows(
  tokenAddress: string,
  tokenSymbol: string = 'TOKEN'
): Promise<ExchangeFlowData> {
  const cacheKey = `exchange_flows_${tokenAddress}`;
  const cached = cache.get<ExchangeFlowData>(cacheKey);
  if (cached) return cached;

  // 토큰 전송 조회
  const transfers = await getTokenTransfers(tokenAddress, 200);

  // 토큰 가격 조회
  let tokenPrice = 1;
  try {
    const priceRes = await axios.get(
      `https://api.dexscreener.com/latest/dex/tokens/${tokenAddress}`,
      { timeout: 5000 }
    );
    tokenPrice = parseFloat(priceRes.data.pairs?.[0]?.priceUsd) || 1;
  } catch {
    // 가격 조회 실패 시 기본값 사용
  }

  // 유입/유출 계산
  let totalInflow = 0;
  let totalOutflow = 0;
  const exchangeFlows: Record<string, { inflow: number; outflow: number }> = {};
  const recentTxs: ExchangeFlowData['recentTransactions'] = [];

  const now = Date.now() / 1000;
  const oneDayAgo = now - 86400;
  const sevenDaysAgo = now - 86400 * 7;

  let flow24h = 0;
  let flow7d = 0;
  let count24h = 0;
  let count7d = 0;

  for (const tx of transfers) {
    const fromLower = tx.from.toLowerCase();
    const toLower = tx.to.toLowerCase();
    const decimals = parseInt(tx.tokenDecimal) || 18;
    const amount = parseFloat(tx.value) / Math.pow(10, decimals);
    const valueUsd = amount * tokenPrice;
    const timestamp = parseInt(tx.timeStamp);

    // 거래소 → 외부 (유출 = 매수 압력)
    if (ALL_EXCHANGE_ADDRESSES.has(fromLower) && !ALL_EXCHANGE_ADDRESSES.has(toLower)) {
      const exchange = getExchangeName(fromLower) || 'unknown';
      totalOutflow += amount;

      if (!exchangeFlows[exchange]) {
        exchangeFlows[exchange] = { inflow: 0, outflow: 0 };
      }
      exchangeFlows[exchange].outflow += amount;

      if (recentTxs.length < 20) {
        recentTxs.push({
          hash: tx.hash,
          type: 'OUTFLOW',
          exchange,
          amount,
          valueUsd,
          timestamp,
        });
      }

      if (timestamp > oneDayAgo) {
        flow24h -= amount;
        count24h++;
      }
      if (timestamp > sevenDaysAgo) {
        flow7d -= amount;
        count7d++;
      }
    }
    // 외부 → 거래소 (유입 = 매도 압력)
    else if (!ALL_EXCHANGE_ADDRESSES.has(fromLower) && ALL_EXCHANGE_ADDRESSES.has(toLower)) {
      const exchange = getExchangeName(toLower) || 'unknown';
      totalInflow += amount;

      if (!exchangeFlows[exchange]) {
        exchangeFlows[exchange] = { inflow: 0, outflow: 0 };
      }
      exchangeFlows[exchange].inflow += amount;

      if (recentTxs.length < 20) {
        recentTxs.push({
          hash: tx.hash,
          type: 'INFLOW',
          exchange,
          amount,
          valueUsd,
          timestamp,
        });
      }

      if (timestamp > oneDayAgo) {
        flow24h += amount;
        count24h++;
      }
      if (timestamp > sevenDaysAgo) {
        flow7d += amount;
        count7d++;
      }
    }
  }

  const netFlow = totalInflow - totalOutflow;

  // 거래소별 분석
  const exchangeBreakdown = Object.entries(exchangeFlows)
    .map(([exchange, flows]) => ({
      exchange,
      inflow: flows.inflow,
      outflow: flows.outflow,
      netFlow: flows.inflow - flows.outflow,
    }))
    .sort((a, b) => Math.abs(b.netFlow) - Math.abs(a.netFlow));

  // 해석
  let interpretation: ExchangeFlowData['interpretation'] = 'NEUTRAL';
  let pressure: ExchangeFlowData['pressure'] = 'BALANCED';
  let signal = '';

  const flowRatio = totalInflow > 0 ? totalOutflow / totalInflow : 1;

  if (flowRatio > 1.5 || netFlow < -totalInflow * 0.2) {
    interpretation = 'ACCUMULATION';
    pressure = 'BUY_PRESSURE';
    signal = '거래소에서 대량 출금 발생. 투자자들이 장기 보유 목적으로 축적 중일 가능성';
  } else if (flowRatio < 0.67 || netFlow > totalOutflow * 0.2) {
    interpretation = 'DISTRIBUTION';
    pressure = 'SELL_PRESSURE';
    signal = '거래소로 대량 입금 발생. 매도 압력 증가 가능성';
  } else {
    signal = '거래소 유입/유출이 균형 상태';
  }

  // 평균 대비 비교
  const avg24h = count24h > 0 ? Math.abs(flow24h) / count24h : 0;
  const avg7d = count7d > 0 ? Math.abs(flow7d) / (count7d / 7) : 0;
  const vs24hAvg = avg24h > 0 ? Math.abs(netFlow) / avg24h : 1;
  const vs7dAvg = avg7d > 0 ? Math.abs(netFlow) / avg7d : 1;

  const result: ExchangeFlowData = {
    token: tokenSymbol,
    tokenAddress,
    timeframe: '24h',
    inflow: totalInflow,
    outflow: totalOutflow,
    netFlow,
    exchangeBreakdown,
    interpretation,
    pressure,
    signal,
    vs24hAvg,
    vs7dAvg,
    recentTransactions: recentTxs,
    lastUpdated: new Date().toISOString(),
  };

  cache.set(cacheKey, result);
  return result;
}

// ETH 거래소 유입/유출 분석
export async function analyzeEthExchangeFlows(): Promise<ExchangeFlowData> {
  const cacheKey = 'eth_exchange_flows';
  const cached = cache.get<ExchangeFlowData>(cacheKey);
  if (cached) return cached;

  // 주요 거래소들의 ETH 유입/유출 합산
  let totalInflow = 0;
  let totalOutflow = 0;
  const exchangeFlows: Record<string, { inflow: number; outflow: number }> = {};
  const recentTxs: ExchangeFlowData['recentTransactions'] = [];

  // ETH 가격
  let ethPrice = 3500;
  try {
    const priceRes = await axios.get(
      'https://api.coingecko.com/api/v3/simple/price?ids=ethereum&vs_currencies=usd'
    );
    ethPrice = priceRes.data.ethereum?.usd || 3500;
  } catch {}

  // 상위 거래소만 샘플링 (API 제한)
  const sampleExchanges = ['binance', 'coinbase', 'kraken'];

  for (const exchangeName of sampleExchanges) {
    const addresses = EXCHANGE_WALLETS[exchangeName];
    if (!addresses || addresses.length === 0) continue;

    // 첫 번째 주소만 사용 (API 제한)
    const transfers = await getExchangeEthTransfers(addresses[0], 50);

    for (const tx of transfers) {
      const fromLower = tx.from.toLowerCase();
      const toLower = tx.to.toLowerCase();
      const valueEth = parseFloat(tx.value) / 1e18;

      if (valueEth < 1) continue; // 소량 필터링

      const isExchangeFrom = addresses.some(a => a.toLowerCase() === fromLower);
      const isExchangeTo = addresses.some(a => a.toLowerCase() === toLower);

      if (!exchangeFlows[exchangeName]) {
        exchangeFlows[exchangeName] = { inflow: 0, outflow: 0 };
      }

      if (isExchangeFrom && !ALL_EXCHANGE_ADDRESSES.has(toLower)) {
        // 거래소 → 외부 (출금)
        totalOutflow += valueEth;
        exchangeFlows[exchangeName].outflow += valueEth;

        if (recentTxs.length < 10) {
          recentTxs.push({
            hash: tx.hash,
            type: 'OUTFLOW',
            exchange: exchangeName,
            amount: valueEth,
            valueUsd: valueEth * ethPrice,
            timestamp: parseInt(tx.timeStamp),
          });
        }
      } else if (isExchangeTo && !ALL_EXCHANGE_ADDRESSES.has(fromLower)) {
        // 외부 → 거래소 (입금)
        totalInflow += valueEth;
        exchangeFlows[exchangeName].inflow += valueEth;

        if (recentTxs.length < 10) {
          recentTxs.push({
            hash: tx.hash,
            type: 'INFLOW',
            exchange: exchangeName,
            amount: valueEth,
            valueUsd: valueEth * ethPrice,
            timestamp: parseInt(tx.timeStamp),
          });
        }
      }
    }
  }

  const netFlow = totalInflow - totalOutflow;
  const flowRatio = totalInflow > 0 ? totalOutflow / totalInflow : 1;

  let interpretation: ExchangeFlowData['interpretation'] = 'NEUTRAL';
  let pressure: ExchangeFlowData['pressure'] = 'BALANCED';
  let signal = '';

  if (flowRatio > 1.3) {
    interpretation = 'ACCUMULATION';
    pressure = 'BUY_PRESSURE';
    signal = 'ETH 거래소 출금 우세. 투자자들이 장기 보유 또는 DeFi 활용 중';
  } else if (flowRatio < 0.77) {
    interpretation = 'DISTRIBUTION';
    pressure = 'SELL_PRESSURE';
    signal = 'ETH 거래소 입금 우세. 매도 대기 물량 증가 가능성';
  } else {
    signal = 'ETH 거래소 유입/유출 균형 상태';
  }

  const exchangeBreakdown = Object.entries(exchangeFlows)
    .map(([exchange, flows]) => ({
      exchange,
      inflow: flows.inflow,
      outflow: flows.outflow,
      netFlow: flows.inflow - flows.outflow,
    }))
    .sort((a, b) => Math.abs(b.netFlow) - Math.abs(a.netFlow));

  const result: ExchangeFlowData = {
    token: 'ETH',
    tokenAddress: '0x0000000000000000000000000000000000000000',
    timeframe: 'recent',
    inflow: totalInflow,
    outflow: totalOutflow,
    netFlow,
    exchangeBreakdown,
    interpretation,
    pressure,
    signal,
    vs24hAvg: 1,
    vs7dAvg: 1,
    recentTransactions: recentTxs.sort((a, b) => b.timestamp - a.timestamp),
    lastUpdated: new Date().toISOString(),
  };

  cache.set(cacheKey, result, 120); // 2분 캐시
  return result;
}
