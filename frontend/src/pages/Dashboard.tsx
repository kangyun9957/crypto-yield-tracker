import { useState } from 'react';
import { MarketOverview } from '../components/dashboard/MarketOverview';
import { CoinTable } from '../components/dashboard/CoinTable';
import { TrendingCoins } from '../components/dashboard/TrendingCoins';
import { TopPools } from '../components/dashboard/TopPools';
import { NewsWidget } from '../components/dashboard/NewsWidget';
import { GasCard, FearGreedCard } from '../components/dashboard/GasWidget';
import { AlphaAlerts } from '../components/dashboard/AlphaAlerts';
import { ExchangeFlows } from '../components/dashboard/ExchangeFlows';
import { SocialSentimentWidget } from '../components/dashboard/SocialSentiment';
import { SmartMoneyWidget } from '../components/dashboard/SmartMoney';
import { AIInsightsWidget } from '../components/dashboard/AIInsights';

type TabType = 'overview' | 'alpha' | 'defi' | 'news';

const tabs = [
  { id: 'overview' as TabType, label: '시장 현황', icon: '📊' },
  { id: 'alpha' as TabType, label: 'Alpha 인사이트', icon: '🔥' },
  { id: 'defi' as TabType, label: 'DeFi & 수익', icon: '💰' },
  { id: 'news' as TabType, label: '뉴스 & 트렌드', icon: '📰' },
];

export function Dashboard() {
  const [activeTab, setActiveTab] = useState<TabType>('overview');

  return (
    <div className="space-y-4">
      {/* 상단 핵심 지표 - 항상 표시 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-3">
        <div className="lg:col-span-4 xl:col-span-4">
          <MarketOverview />
        </div>
        <div className="col-span-2 xl:col-span-2 grid grid-cols-2 gap-3">
          <FearGreedCard compact />
          <GasCard compact />
        </div>
      </div>

      {/* 탭 네비게이션 */}
      <div className="flex items-center gap-1 border-b border-crypto-border pb-1">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-t-lg transition-all ${
              activeTab === tab.id
                ? 'bg-crypto-card text-white border-b-2 border-crypto-primary'
                : 'text-gray-400 hover:text-white hover:bg-crypto-card/50'
            }`}
          >
            <span>{tab.icon}</span>
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* 탭 콘텐츠 */}
      <div className="min-h-[600px]">
        {activeTab === 'overview' && <OverviewTab />}
        {activeTab === 'alpha' && <AlphaTab />}
        {activeTab === 'defi' && <DefiTab />}
        {activeTab === 'news' && <NewsTab />}
      </div>
    </div>
  );
}

// 시장 현황 탭
function OverviewTab() {
  return (
    <div className="grid grid-cols-1 xl:grid-cols-4 gap-4">
      {/* 코인 테이블 - 메인 */}
      <div className="xl:col-span-3">
        <div className="card h-full">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold">시가총액 순위</h2>
            <span className="text-xs text-gray-400">실시간</span>
          </div>
          <div className="max-h-[520px] overflow-y-auto">
            <CoinTable />
          </div>
        </div>
      </div>

      {/* 사이드 위젯들 */}
      <div className="xl:col-span-1 space-y-4">
        <ExchangeFlowsCompact />
        <TrendingCoinsCompact />
      </div>
    </div>
  );
}

// Alpha 인사이트 탭
function AlphaTab() {
  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
      {/* 좌측: 소셜 & 스마트머니 */}
      <div className="space-y-4">
        <SocialSentimentWidget />
        <SmartMoneyWidget />
      </div>

      {/* 우측: AI & 알파 알림 */}
      <div className="space-y-4">
        <AIInsightsWidget />
        <AlphaAlerts />
      </div>
    </div>
  );
}

// DeFi 탭
function DefiTab() {
  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
      <div className="xl:col-span-2">
        <TopPoolsExpanded />
      </div>
      <div className="space-y-4">
        <ExchangeFlows />
        <GasCardExpanded />
      </div>
    </div>
  );
}

// 뉴스 탭
function NewsTab() {
  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
      <div className="xl:col-span-2">
        <NewsWidgetExpanded />
      </div>
      <div>
        <TrendingCoins />
      </div>
    </div>
  );
}

// ============ 컴팩트 컴포넌트들 ============

// 거래소 플로우 컴팩트 버전
function ExchangeFlowsCompact() {
  return (
    <div className="card">
      <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
        <span>📈</span>
        거래소 플로우
      </h3>
      <ExchangeFlows />
    </div>
  );
}

// 트렌딩 코인 컴팩트 버전
function TrendingCoinsCompact() {
  return (
    <div className="card">
      <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
        <span>🔥</span>
        트렌딩
      </h3>
      <TrendingCoins compact />
    </div>
  );
}

// 가스 카드 확장 버전
function GasCardExpanded() {
  return (
    <div className="card">
      <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
        <span>⛽</span>
        가스 현황
      </h3>
      <GasCard />
    </div>
  );
}

// Top Pools 확장 버전
function TopPoolsExpanded() {
  return (
    <div className="card h-full">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold flex items-center gap-2">
          <span>💎</span>
          Top DeFi 풀
        </h2>
        <span className="text-xs text-gray-400">APY 기준</span>
      </div>
      <TopPools expanded />
    </div>
  );
}

// 뉴스 위젯 확장 버전
function NewsWidgetExpanded() {
  return (
    <div className="card h-full">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold flex items-center gap-2">
          <span>📰</span>
          최신 뉴스
        </h2>
      </div>
      <NewsWidget expanded />
    </div>
  );
}
