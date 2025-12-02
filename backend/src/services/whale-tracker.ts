import axios from 'axios';
import NodeCache from 'node-cache';

const cache = new NodeCache({ stdTTL: 60 });

export interface WhaleTransaction {
  hash: string;
  from: string;
  to: string;
  fromLabel: string | null;
  toLabel: string | null;
  value: string;
  valueUsd: number;
  token: string;
  tokenAddress: string;
  timestamp: number;
  type: 'buy' | 'sell' | 'transfer';
  chain: string;
}

export interface WalletInfo {
  address: string;
  label: string | null;
  tags: string[];
  netWorth?: number;
}

// 알려진 지갑 레이블
const KNOWN_WALLETS: Record<string, { label: string; tags: string[] }> = {
  // 거래소
  '0x28c6c06298d514db089934071355e5743bf21d60': { label: 'Binance', tags: ['CEX', 'Hot Wallet'] },
  '0x21a31ee1afc51d94c2efccaa2092ad1028285549': { label: 'Binance', tags: ['CEX'] },
  '0xdfd5293d8e347dfe59e90efd55b2956a1343963d': { label: 'Binance', tags: ['CEX'] },
  '0x56eddb7aa87536c09ccc2793473599fd21a8b17f': { label: 'Binance', tags: ['CEX'] },
  '0x9696f59e4d72e237be84ffd425dcad154bf96976': { label: 'Binance', tags: ['CEX'] },
  '0x4976a4a02f38326660d17bf34b431dc6e2eb2327': { label: 'Binance', tags: ['CEX'] },
  '0xf977814e90da44bfa03b6295a0616a897441acec': { label: 'Binance', tags: ['CEX', 'Cold Wallet'] },
  '0x5a52e96bacdabb82fd05763e25335261b270efcb': { label: 'Binance', tags: ['CEX'] },
  '0x3c783c21a0383057d128bae431894a5c19f9cf06': { label: 'Binance', tags: ['CEX'] },

  '0x6cc5f688a315f3dc28a7781717a9a798a59fda7b': { label: 'OKX', tags: ['CEX'] },
  '0x98ec059dc3adfbdd63429454aeb0c990fba4a128': { label: 'OKX', tags: ['CEX'] },

  '0x1ab4973a48dc892cd9971ece8e01dcc7688f8f23': { label: 'Coinbase', tags: ['CEX'] },
  '0x503828976d22510aad0201ac7ec88293211d23da': { label: 'Coinbase', tags: ['CEX'] },
  '0xddfabcdc4d8ffc6d5beaf154f18b778f892a0740': { label: 'Coinbase', tags: ['CEX'] },
  '0x3cd751e6b0078be393132286c442345e5dc49699': { label: 'Coinbase', tags: ['CEX'] },

  '0x2faf487a4414fe77e2327f0bf4ae2a264a776ad2': { label: 'FTX', tags: ['CEX', 'Bankrupt'] },
  '0xc098b2a3aa256d2140208c3de6543aaef5cd3a94': { label: 'FTX', tags: ['CEX', 'Bankrupt'] },

  '0x0d0707963952f2fba59dd06f2b425ace40b492fe': { label: 'Gate.io', tags: ['CEX'] },
  '0xd793281182a0e3e023116004778f45c29fc14f19': { label: 'Gate.io', tags: ['CEX'] },

  // VC/펀드
  '0x0716a17fbaee714f1e6ab0f9d59edbc5f09815c0': { label: 'Jump Trading', tags: ['Fund', 'Market Maker'] },
  '0x9b64203878f24eb0cdf55c8c6fa7d08ba0cf77e5': { label: 'Jump Trading', tags: ['Fund'] },
  '0xdbf5e9c5206d0db70a90108bf936da60221dc080': { label: 'Wintermute', tags: ['Market Maker'] },
  '0x00000000ae347930bd1e7b0f35588b92280f9e75': { label: 'Wintermute', tags: ['Market Maker'] },
  '0x5041ed759dd4afc3a72b8192c143f72f4724081a': { label: 'a16z', tags: ['VC'] },
  '0x66b870ddf78c975af5cd8edc6de25eca81791de1': { label: 'Paradigm', tags: ['VC'] },

  // 유명 트레이더
  '0x020ca66c30bec2c4fe3861a94e4db4a498a35872': { label: 'Pranksy', tags: ['NFT Whale', 'Influencer'] },
  '0xd8da6bf26964af9d7eed9e03e53415d37aa96045': { label: 'vitalik.eth', tags: ['Ethereum Founder'] },
  '0x220866b1a2219f40e72f5c628b65d54268ca3a9d': { label: 'Tetranode', tags: ['DeFi Whale'] },

  // 프로토콜
  '0x40ec5b33f54e0e8a33a975908c5ba1c14e5bbbdf': { label: 'Polygon Bridge', tags: ['Bridge'] },
  '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48': { label: 'USDC Contract', tags: ['Stablecoin'] },
  '0xdac17f958d2ee523a2206206994597c13d831ec7': { label: 'USDT Contract', tags: ['Stablecoin'] },
};

// 지갑 레이블 조회
export function getWalletLabel(address: string): WalletInfo {
  const normalizedAddress = address.toLowerCase();
  const known = KNOWN_WALLETS[normalizedAddress];

  return {
    address,
    label: known?.label || null,
    tags: known?.tags || [],
  };
}

// Etherscan에서 대규모 토큰 전송 조회
export async function getWhaleTransactions(
  tokenAddress: string,
  minValueUsd: number = 100000
): Promise<WhaleTransaction[]> {
  const cacheKey = `whale_tx_${tokenAddress}_${minValueUsd}`;
  const cached = cache.get<WhaleTransaction[]>(cacheKey);
  if (cached) return cached;

  try {
    const apiKey = process.env.ETHERSCAN_API_KEY || '';

    // 최근 토큰 전송 조회
    const response = await axios.get('https://api.etherscan.io/api', {
      params: {
        module: 'account',
        action: 'tokentx',
        contractaddress: tokenAddress,
        page: 1,
        offset: 100,
        sort: 'desc',
        apikey: apiKey,
      },
      timeout: 10000,
    });

    if (response.data.status !== '1') {
      return [];
    }

    // 토큰 가격 조회 시도
    let tokenPrice = 1;
    try {
      const priceRes = await axios.get(
        `https://api.dexscreener.com/latest/dex/tokens/${tokenAddress}`,
        { timeout: 5000 }
      );
      tokenPrice = parseFloat(priceRes.data.pairs?.[0]?.priceUsd) || 1;
    } catch {
      // 가격을 못 가져오면 기본값 사용
    }

    const transactions: WhaleTransaction[] = response.data.result
      .map((tx: any) => {
        const decimals = parseInt(tx.tokenDecimal) || 18;
        const value = parseFloat(tx.value) / Math.pow(10, decimals);
        const valueUsd = value * tokenPrice;

        const fromInfo = getWalletLabel(tx.from);
        const toInfo = getWalletLabel(tx.to);

        // 거래 타입 추론
        let type: 'buy' | 'sell' | 'transfer' = 'transfer';
        if (fromInfo.tags.includes('CEX')) type = 'buy'; // CEX에서 출금 = 매수
        if (toInfo.tags.includes('CEX')) type = 'sell'; // CEX로 입금 = 매도

        return {
          hash: tx.hash,
          from: tx.from,
          to: tx.to,
          fromLabel: fromInfo.label,
          toLabel: toInfo.label,
          value: value.toFixed(4),
          valueUsd,
          token: tx.tokenSymbol,
          tokenAddress: tx.contractAddress,
          timestamp: parseInt(tx.timeStamp),
          type,
          chain: 'ethereum',
        };
      })
      .filter((tx: WhaleTransaction) => tx.valueUsd >= minValueUsd)
      .slice(0, 20);

    cache.set(cacheKey, transactions);
    return transactions;
  } catch (error) {
    console.error('Failed to fetch whale transactions:', error);
    return [];
  }
}

// ETH 대규모 전송 조회
export async function getEthWhaleTransactions(
  minValueEth: number = 100
): Promise<WhaleTransaction[]> {
  const cacheKey = `whale_eth_${minValueEth}`;
  const cached = cache.get<WhaleTransaction[]>(cacheKey);
  if (cached) return cached;

  try {
    const apiKey = process.env.ETHERSCAN_API_KEY || '';

    // 최근 블록 조회
    const blockResponse = await axios.get('https://api.etherscan.io/api', {
      params: {
        module: 'proxy',
        action: 'eth_blockNumber',
        apikey: apiKey,
      },
      timeout: 5000,
    });

    const latestBlock = parseInt(blockResponse.data.result, 16);
    const fromBlock = latestBlock - 1000; // 최근 ~1000블록

    // 대규모 ETH 전송은 API로 직접 조회 어려움
    // 대신 특정 알려진 고래 지갑의 활동 조회
    const whaleAddresses = Object.keys(KNOWN_WALLETS).slice(0, 5);

    const transactions: WhaleTransaction[] = [];

    for (const address of whaleAddresses) {
      try {
        const txResponse = await axios.get('https://api.etherscan.io/api', {
          params: {
            module: 'account',
            action: 'txlist',
            address,
            startblock: fromBlock,
            endblock: latestBlock,
            sort: 'desc',
            apikey: apiKey,
          },
          timeout: 5000,
        });

        if (txResponse.data.status === '1') {
          const walletTxs = txResponse.data.result
            .filter((tx: any) => {
              const valueEth = parseFloat(tx.value) / 1e18;
              return valueEth >= minValueEth;
            })
            .map((tx: any) => {
              const fromInfo = getWalletLabel(tx.from);
              const toInfo = getWalletLabel(tx.to);
              const valueEth = parseFloat(tx.value) / 1e18;

              return {
                hash: tx.hash,
                from: tx.from,
                to: tx.to,
                fromLabel: fromInfo.label,
                toLabel: toInfo.label,
                value: valueEth.toFixed(4),
                valueUsd: valueEth * 3500, // 대략적인 ETH 가격
                token: 'ETH',
                tokenAddress: '',
                timestamp: parseInt(tx.timeStamp),
                type: 'transfer' as const,
                chain: 'ethereum',
              };
            });

          transactions.push(...walletTxs);
        }
      } catch {
        // 개별 지갑 조회 실패 무시
      }
    }

    // 시간순 정렬 및 중복 제거
    const uniqueTxs = transactions
      .sort((a, b) => b.timestamp - a.timestamp)
      .filter((tx, index, self) => self.findIndex(t => t.hash === tx.hash) === index)
      .slice(0, 20);

    cache.set(cacheKey, uniqueTxs);
    return uniqueTxs;
  } catch (error) {
    console.error('Failed to fetch ETH whale transactions:', error);
    return [];
  }
}

// 특정 지갑 활동 조회
export async function getWalletActivity(address: string): Promise<any> {
  const cacheKey = `wallet_activity_${address}`;
  const cached = cache.get<any>(cacheKey);
  if (cached) return cached;

  try {
    const apiKey = process.env.ETHERSCAN_API_KEY || '';

    const [txResponse, tokenTxResponse, balanceResponse] = await Promise.all([
      axios.get('https://api.etherscan.io/api', {
        params: {
          module: 'account',
          action: 'txlist',
          address,
          page: 1,
          offset: 20,
          sort: 'desc',
          apikey: apiKey,
        },
      }),
      axios.get('https://api.etherscan.io/api', {
        params: {
          module: 'account',
          action: 'tokentx',
          address,
          page: 1,
          offset: 20,
          sort: 'desc',
          apikey: apiKey,
        },
      }),
      axios.get('https://api.etherscan.io/api', {
        params: {
          module: 'account',
          action: 'balance',
          address,
          apikey: apiKey,
        },
      }),
    ]);

    const walletInfo = getWalletLabel(address);
    const ethBalance = parseFloat(balanceResponse.data.result) / 1e18;

    const activity = {
      ...walletInfo,
      ethBalance: ethBalance.toFixed(4),
      recentTransactions: txResponse.data.result?.slice(0, 10) || [],
      recentTokenTransfers: tokenTxResponse.data.result?.slice(0, 10) || [],
    };

    cache.set(cacheKey, activity, 120);
    return activity;
  } catch (error) {
    console.error(`Failed to fetch activity for ${address}:`, error);
    return null;
  }
}
