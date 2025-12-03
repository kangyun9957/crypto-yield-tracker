import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useCryptoSearch } from '../../hooks/useCrypto';
import { useUnreadCount } from '../../hooks/useAlerts';

export function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [showResults, setShowResults] = useState(false);
  const { data: searchResults } = useCryptoSearch(searchQuery);
  const { data: unreadCount } = useUnreadCount();

  const navItems = [
    { path: '/', label: '대시보드' },
    { path: '/portfolio', label: '포트폴리오' },
    { path: '/research', label: '리서치' },
    { path: '/defi', label: 'DeFi 수익률' },
    { path: '/airdrops', label: '에어드랍' },
    { path: '/scanner', label: '토큰 스캐너' },
    { path: '/alerts', label: '알림', badge: unreadCount },
  ];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchResults && searchResults.length > 0) {
      navigate(`/coin/${searchResults[0].id}`);
      setSearchQuery('');
      setShowResults(false);
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-crypto-darker/95 backdrop-blur border-b border-crypto-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* 로고 */}
          <Link to="/" className="flex items-center space-x-2">
            <svg className="w-8 h-8 text-crypto-primary" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm.31-8.86c-1.77-.45-2.34-.94-2.34-1.67 0-.84.79-1.43 2.1-1.43 1.38 0 1.9.66 1.94 1.64h1.71c-.05-1.34-.87-2.57-2.49-2.97V5H10.9v1.69c-1.51.32-2.72 1.3-2.72 2.81 0 1.79 1.49 2.69 3.66 3.21 1.95.46 2.34 1.15 2.34 1.87 0 .53-.39 1.39-2.1 1.39-1.6 0-2.23-.72-2.32-1.64H8.04c.1 1.7 1.36 2.66 2.86 2.97V19h2.34v-1.67c1.52-.29 2.72-1.16 2.73-2.77-.01-2.2-1.9-2.96-3.66-3.42z"/>
            </svg>
            <span className="text-xl font-bold text-white">CryptoTracker</span>
          </Link>

          {/* 네비게이션 */}
          <nav className="hidden md:flex items-center space-x-1">
            {navItems.map(item => (
              <Link
                key={item.path}
                to={item.path}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors relative ${
                  location.pathname === item.path
                    ? 'bg-crypto-card text-white'
                    : 'text-gray-400 hover:text-white hover:bg-crypto-card/50'
                }`}
              >
                {item.label}
                {item.badge && item.badge > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-crypto-red text-white text-xs rounded-full flex items-center justify-center">
                    {item.badge > 9 ? '9+' : item.badge}
                  </span>
                )}
              </Link>
            ))}
          </nav>

          {/* 검색 */}
          <div className="relative">
            <form onSubmit={handleSearch}>
              <input
                type="text"
                placeholder="코인 검색..."
                value={searchQuery}
                onChange={e => {
                  setSearchQuery(e.target.value);
                  setShowResults(true);
                }}
                onFocus={() => setShowResults(true)}
                onBlur={() => setTimeout(() => setShowResults(false), 200)}
                className="w-48 sm:w-64 bg-crypto-card border border-crypto-border rounded-lg px-4 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-crypto-primary"
              />
            </form>

            {/* 검색 결과 */}
            {showResults && searchResults && searchResults.length > 0 && (
              <div className="absolute top-full mt-2 w-full bg-crypto-card border border-crypto-border rounded-lg shadow-xl overflow-hidden">
                {searchResults.slice(0, 5).map((coin: any) => (
                  <button
                    key={coin.id}
                    onClick={() => {
                      navigate(`/coin/${coin.id}`);
                      setSearchQuery('');
                      setShowResults(false);
                    }}
                    className="w-full px-4 py-3 flex items-center space-x-3 hover:bg-crypto-border transition-colors text-left"
                  >
                    <img src={coin.thumb} alt={coin.name} className="w-6 h-6 rounded-full" />
                    <div>
                      <div className="text-sm font-medium text-white">{coin.name}</div>
                      <div className="text-xs text-gray-400 uppercase">{coin.symbol}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
