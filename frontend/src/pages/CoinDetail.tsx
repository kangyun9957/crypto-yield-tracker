import { useParams, Link } from 'react-router-dom';
import { useCryptoDetail } from '../hooks/useCrypto';
import { PriceChart } from '../components/coin/PriceChart';
import { CoinInfo } from '../components/coin/CoinInfo';
import { CoinPools } from '../components/coin/CoinPools';
import { Prediction } from '../components/coin/Prediction';
import { RiskMetrics } from '../components/coin/RiskMetrics';
import { TechnicalAnalysis } from '../components/coin/TechnicalAnalysis';
import { Loading } from '../components/common/Loading';

export function CoinDetail() {
  const { id } = useParams<{ id: string }>();
  const { data: coin, isLoading, error } = useCryptoDetail(id || '');

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loading />
      </div>
    );
  }

  if (error || !coin) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-bold text-white mb-4">코인을 찾을 수 없습니다</h2>
        <Link to="/" className="btn-primary">
          대시보드로 돌아가기
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 뒤로가기 */}
      <Link to="/" className="inline-flex items-center text-gray-400 hover:text-white transition-colors">
        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        대시보드로
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 메인 콘텐츠 */}
        <div className="lg:col-span-2 space-y-6">
          <CoinInfo coin={coin} />
          <PriceChart coinId={coin.id} />
          <TechnicalAnalysis coinId={coin.id} />
        </div>

        {/* 사이드바 */}
        <div className="space-y-6">
          <RiskMetrics coinId={coin.id} />
          <Prediction coinId={coin.id} />
          <CoinPools symbol={coin.symbol} />
        </div>
      </div>
    </div>
  );
}
