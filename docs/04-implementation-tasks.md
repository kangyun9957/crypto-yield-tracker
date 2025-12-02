# 04. 구현 작업 목록

## Phase 1: 백엔드 기반 구축

### Task 1.1: 프로젝트 초기화
- [x] 프로젝트 디렉토리 구조 생성
- [x] TypeScript 설정
- [x] 의존성 설치

### Task 1.2: 타입 정의
- [x] CryptoPrice 인터페이스
- [x] CryptoDetail 인터페이스
- [x] DEXPool 인터페이스
- [x] Airdrop 인터페이스
- [x] NewsItem 인터페이스
- [x] YieldPrediction 인터페이스

### Task 1.3: 외부 API 서비스
- [x] CoinGecko 서비스 구현
- [x] DeFiLlama 서비스 구현
- [x] 에어드랍 서비스 구현
- [x] 뉴스 서비스 구현
- [x] 예측 서비스 구현

### Task 1.4: API 라우트
- [x] 시장 라우트
- [x] 암호화폐 라우트
- [x] DeFi 라우트
- [x] 에어드랍 라우트
- [x] 예측 라우트
- [x] 뉴스 라우트

### Task 1.5: 서버 설정
- [x] Express 앱 설정
- [x] CORS 설정
- [x] 에러 핸들링
- [x] 로깅

---

## Phase 2: 프론트엔드 기반 구축

### Task 2.1: 프로젝트 초기화
- [x] Vite + React 설정
- [x] TypeScript 설정
- [x] Tailwind CSS 설정
- [x] React Router 설정
- [x] TanStack Query 설정

### Task 2.2: 공통 컴포넌트
- [x] Header 컴포넌트
- [x] Footer 컴포넌트 (App.tsx에 포함)
- [x] Loading 컴포넌트
- [x] TableSkeleton 컴포넌트

### Task 2.3: API 서비스
- [x] API 클라이언트 설정
- [x] 암호화폐 API 훅
- [x] DeFi API 훅
- [x] 에어드랍 API 훅
- [x] 뉴스 API 훅

---

## Phase 3: 주요 페이지 구현

### Task 3.1: 대시보드 페이지
- [x] MarketOverview 컴포넌트
- [x] CoinTable 컴포넌트
- [x] TrendingCoins 컴포넌트
- [x] TopPools 컴포넌트
- [x] NewsWidget 컴포넌트

### Task 3.2: 코인 상세 페이지
- [x] PriceChart 컴포넌트
- [x] CoinInfo 컴포넌트
- [x] CoinPools 컴포넌트
- [x] Prediction 컴포넌트

### Task 3.3: DeFi 페이지
- [x] PoolTable 컴포넌트
- [x] ChainFilter (PoolTable에 통합)
- [x] APY 정렬 기능

### Task 3.4: 에어드랍 페이지
- [x] AirdropCard 컴포넌트
- [x] AirdropList (Airdrops 페이지에 통합)
- [x] 필터링 기능
- [x] RaisesList 컴포넌트

---

## Phase 4: 고급 기능

### Task 4.1: 수익률 예측
- [x] 기술적 분석 (SMA, RSI, 변동성)
- [x] 예측 요소 표시
- [x] 신뢰도 표시

### Task 4.2: 검색 기능
- [x] 글로벌 검색바
- [x] 자동완성
- [x] 검색 결과 드롭다운

### Task 4.3: 사용자 경험
- [x] 다크 모드 (기본 적용)
- [x] 반응형 디자인
- [x] 로딩 스켈레톤

---

## Phase 4.5: Web3 Degen 기능 (신규)

### Task 4.5.1: 백엔드 Degen API 서비스
- [x] airdrop-api.ts - 외부 에어드랍 API 연동
- [x] token-scanner.ts - DEX Screener, GoPlusLabs 연동
- [x] gas-tracker.ts - 멀티체인 가스 추적
- [x] whale-tracker.ts - 고래 트랜잭션 모니터링

### Task 4.5.2: 백엔드 Degen 라우트
- [x] /api/degen/airdrops/* 라우트
- [x] /api/degen/tokens/* 라우트
- [x] /api/degen/gas 라우트
- [x] /api/degen/whales/* 라우트

### Task 4.5.3: 프론트엔드 Degen 훅
- [x] useDegen.ts - Degen API React Query 훅

### Task 4.5.4: 프론트엔드 Degen 페이지/컴포넌트
- [x] TokenScanner 페이지 - 토큰 스캐닝 및 보안 체크
- [x] GasWidget, GasCard, FearGreedCard 컴포넌트
- [x] AlphaAlerts 컴포넌트 - 대시보드 알파 알림

### Task 4.5.5: 기존 페이지 개선
- [x] 에어드랍 페이지 Alpha 뷰 추가 (외부 API 연동)
- [x] 대시보드에 Alpha Alerts, Gas, Fear&Greed 위젯 추가
- [x] 네비게이션에 토큰 스캐너 메뉴 추가

---

## Phase 5: 테스트 및 배포

### Task 5.1: 테스트
- [ ] API 엔드포인트 테스트
- [ ] 컴포넌트 테스트
- [ ] E2E 테스트

### Task 5.2: 최적화
- [ ] 번들 최적화
- [ ] 이미지 최적화
- [ ] 캐싱 전략 최적화

### Task 5.3: 배포
- [ ] 백엔드 배포 (Railway/Render)
- [ ] 프론트엔드 배포 (Vercel/Netlify)
- [ ] 환경 변수 설정
