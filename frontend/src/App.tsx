import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Header } from './components/common/Header';
import { Dashboard } from './pages/Dashboard';
import { CoinDetail } from './pages/CoinDetail';
import { DeFi } from './pages/DeFi';
import { Airdrops } from './pages/Airdrops';
import { TokenScanner } from './pages/TokenScanner';
import { Alerts } from './pages/Alerts';
import { Portfolio } from './pages/Portfolio';
import { Research } from './pages/Research';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <div className="min-h-screen bg-crypto-dark">
          <Header />
          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/coin/:id" element={<CoinDetail />} />
              <Route path="/defi" element={<DeFi />} />
              <Route path="/airdrops" element={<Airdrops />} />
              <Route path="/scanner" element={<TokenScanner />} />
              <Route path="/alerts" element={<Alerts />} />
              <Route path="/portfolio" element={<Portfolio />} />
              <Route path="/research" element={<Research />} />
            </Routes>
          </main>
          <footer className="border-t border-crypto-border py-6 mt-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-gray-400 text-sm">
              <p>Crypto Yield Tracker - 암호화폐 수익률 추적 플랫폼</p>
              <p className="mt-1">
                데이터 출처: CoinGecko, DeFiLlama
              </p>
            </div>
          </footer>
        </div>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
