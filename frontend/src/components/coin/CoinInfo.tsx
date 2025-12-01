import type { CryptoDetail } from '../../types';

interface CoinInfoProps {
  coin: CryptoDetail;
}

function formatNumber(num: number): string {
  if (num >= 1e12) return `$${(num / 1e12).toFixed(2)}T`;
  if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`;
  if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`;
  return `$${num.toLocaleString()}`;
}

function formatSupply(num: number): string {
  if (num >= 1e9) return `${(num / 1e9).toFixed(2)}B`;
  if (num >= 1e6) return `${(num / 1e6).toFixed(2)}M`;
  return num.toLocaleString();
}

function formatPrice(price: number): string {
  if (price >= 1) return `$${price.toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
  if (price >= 0.01) return `$${price.toFixed(4)}`;
  return `$${price.toFixed(8)}`;
}

export function CoinInfo({ coin }: CoinInfoProps) {
  const marketData = coin.market_data;
  const priceChange24h = marketData.price_change_percentage_24h;
  const isUp = priceChange24h >= 0;

  const stats = [
    { label: '시가총액', value: formatNumber(marketData.market_cap.usd) },
    { label: '24시간 거래량', value: formatNumber(marketData.total_volume.usd) },
    { label: '유통량', value: formatSupply(marketData.circulating_supply) },
    { label: '총 발행량', value: marketData.total_supply ? formatSupply(marketData.total_supply) : '∞' },
    { label: '최고가 (ATH)', value: formatPrice(marketData.ath.usd) },
    { label: 'ATH 대비', value: `${marketData.ath_change_percentage.usd.toFixed(2)}%` },
  ];

  const priceChanges = [
    { label: '24시간', value: marketData.price_change_percentage_24h },
    { label: '7일', value: marketData.price_change_percentage_7d },
    { label: '30일', value: marketData.price_change_percentage_30d },
    { label: '1년', value: marketData.price_change_percentage_1y },
  ];

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <div className="card">
        <div className="flex items-center space-x-4 mb-4">
          <img src={coin.image.large} alt={coin.name} className="w-16 h-16 rounded-full" />
          <div>
            <h1 className="text-2xl font-bold text-white">{coin.name}</h1>
            <span className="text-gray-400 uppercase">{coin.symbol}</span>
          </div>
        </div>

        <div className="flex items-baseline space-x-4">
          <span className="text-4xl font-bold text-white font-mono">
            {formatPrice(marketData.current_price.usd)}
          </span>
          <span className={`text-xl font-semibold ${isUp ? 'price-up' : 'price-down'}`}>
            {isUp ? '+' : ''}{priceChange24h.toFixed(2)}%
          </span>
        </div>

        {/* 카테고리 */}
        {coin.categories && coin.categories.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-4">
            {coin.categories.filter(Boolean).slice(0, 5).map(category => (
              <span
                key={category}
                className="text-xs px-2 py-1 rounded bg-crypto-border text-gray-300"
              >
                {category}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* 가격 변동 */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">가격 변동</h3>
        <div className="grid grid-cols-4 gap-4">
          {priceChanges.map(item => (
            <div key={item.label} className="text-center">
              <div className="text-sm text-gray-400 mb-1">{item.label}</div>
              <div className={`text-lg font-semibold ${
                item.value >= 0 ? 'price-up' : 'price-down'
              }`}>
                {item.value !== null ? `${item.value >= 0 ? '+' : ''}${item.value.toFixed(2)}%` : '-'}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 시장 데이터 */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">시장 데이터</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {stats.map(stat => (
            <div key={stat.label}>
              <div className="text-sm text-gray-400 mb-1">{stat.label}</div>
              <div className="text-lg font-medium text-white">{stat.value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* 링크 */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">링크</h3>
        <div className="flex flex-wrap gap-2">
          {coin.links.homepage[0] && (
            <a
              href={coin.links.homepage[0]}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary text-sm flex items-center space-x-1"
            >
              <span>🌐</span>
              <span>웹사이트</span>
            </a>
          )}
          {coin.links.twitter_screen_name && (
            <a
              href={`https://twitter.com/${coin.links.twitter_screen_name}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary text-sm flex items-center space-x-1"
            >
              <span>🐦</span>
              <span>Twitter</span>
            </a>
          )}
          {coin.links.telegram_channel_identifier && (
            <a
              href={`https://t.me/${coin.links.telegram_channel_identifier}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary text-sm flex items-center space-x-1"
            >
              <span>📱</span>
              <span>Telegram</span>
            </a>
          )}
          {coin.links.subreddit_url && (
            <a
              href={coin.links.subreddit_url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary text-sm flex items-center space-x-1"
            >
              <span>📢</span>
              <span>Reddit</span>
            </a>
          )}
          {coin.links.blockchain_site[0] && (
            <a
              href={coin.links.blockchain_site[0]}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary text-sm flex items-center space-x-1"
            >
              <span>🔗</span>
              <span>Explorer</span>
            </a>
          )}
        </div>
      </div>

      {/* 설명 */}
      {coin.description.en && (
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">소개</h3>
          <div
            className="text-gray-300 text-sm leading-relaxed prose prose-invert max-w-none"
            dangerouslySetInnerHTML={{
              __html: coin.description.en.split('.').slice(0, 5).join('.') + '.'
            }}
          />
        </div>
      )}
    </div>
  );
}
