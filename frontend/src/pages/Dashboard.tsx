import { MarketOverview } from '../components/dashboard/MarketOverview';
import { CoinTable } from '../components/dashboard/CoinTable';
import { TrendingCoins } from '../components/dashboard/TrendingCoins';
import { TopPools } from '../components/dashboard/TopPools';
import { NewsWidget } from '../components/dashboard/NewsWidget';

export function Dashboard() {
  return (
    <div className="space-y-6">
      {/* 시장 개요 */}
      <section>
        <h2 className="text-xl font-bold mb-4">시장 개요</h2>
        <MarketOverview />
      </section>

      {/* 메인 콘텐츠 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 코인 테이블 */}
        <div className="lg:col-span-2">
          <div className="card">
            <h2 className="text-xl font-bold mb-4">시가총액 순위</h2>
            <CoinTable />
          </div>
        </div>

        {/* 사이드바 */}
        <div className="space-y-6">
          <TrendingCoins />
          <TopPools />
          <NewsWidget />
        </div>
      </div>
    </div>
  );
}
