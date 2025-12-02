import { useNews } from '../../hooks/useNews';
import { Loading } from '../common/Loading';
import type { NewsItem } from '../../types';

function timeAgo(dateString: string): string {
  const now = new Date();
  const date = new Date(dateString);
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 60) return '방금 전';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}분 전`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}시간 전`;
  return `${Math.floor(seconds / 86400)}일 전`;
}

export function NewsWidget({ expanded = false }: { expanded?: boolean }) {
  const { data: news, isLoading, error } = useNews('all');

  const displayCount = expanded ? 10 : 5;

  if (isLoading) {
    return (
      <div className={expanded ? '' : 'card'}>
        {!expanded && <h3 className="text-lg font-semibold mb-4">최신 뉴스</h3>}
        <Loading />
      </div>
    );
  }

  if (error || !news || news.length === 0) {
    return null;
  }

  // 확장 버전 - 더 많은 뉴스와 상세 정보
  if (expanded) {
    return (
      <div className="space-y-4">
        {news.slice(0, displayCount).map((item: NewsItem) => (
          <a
            key={item.id}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="block p-4 rounded-lg bg-crypto-dark/30 hover:bg-crypto-dark/50 border border-crypto-border/30 transition-colors group"
          >
            <h4 className="text-base font-medium text-white group-hover:text-crypto-primary transition-colors line-clamp-2 mb-2">
              {item.title}
            </h4>
            <div className="flex items-center justify-between text-sm text-gray-400 mb-2">
              <span className="font-medium">{item.source.title}</span>
              <span>{timeAgo(item.published_at)}</span>
            </div>
            {item.currencies && item.currencies.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {item.currencies.slice(0, 5).map(currency => (
                  <span
                    key={currency.code}
                    className="text-xs px-2 py-0.5 rounded bg-crypto-primary/20 text-crypto-primary"
                  >
                    {currency.code}
                  </span>
                ))}
              </div>
            )}
          </a>
        ))}
      </div>
    );
  }

  return (
    <div className="card">
      <h3 className="text-lg font-semibold mb-4 flex items-center">
        <span className="mr-2">📰</span>
        최신 뉴스
      </h3>
      <div className="space-y-4">
        {news.slice(0, displayCount).map((item: NewsItem) => (
          <a
            key={item.id}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="block p-3 rounded-lg hover:bg-crypto-border/30 transition-colors group"
          >
            <h4 className="text-sm font-medium text-white group-hover:text-crypto-primary transition-colors line-clamp-2 mb-2">
              {item.title}
            </h4>
            <div className="flex items-center justify-between text-xs text-gray-400">
              <span>{item.source.title}</span>
              <span>{timeAgo(item.published_at)}</span>
            </div>
            {item.currencies && item.currencies.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {item.currencies.slice(0, 3).map(currency => (
                  <span
                    key={currency.code}
                    className="text-xs px-2 py-0.5 rounded bg-crypto-primary/20 text-crypto-primary"
                  >
                    {currency.code}
                  </span>
                ))}
              </div>
            )}
          </a>
        ))}
      </div>
    </div>
  );
}
