# 03. 프론트엔드 설정

## 설치 및 실행

### 의존성 설치
```bash
cd frontend
npm install
```

### 개발 서버 실행
```bash
npm run dev
```

### 프로덕션 빌드
```bash
npm run build
```

## 주요 페이지

### 1. 대시보드 (/)
- 시장 개요 위젯
- 시가총액 상위 코인 테이블
- 트렌딩 코인
- 최신 뉴스
- 최고 APY 풀

### 2. 코인 상세 (/coin/:id)
- 가격 차트 (7일/30일/90일)
- 시장 데이터
- 관련 DEX 풀
- 가격 예측
- 관련 뉴스

### 3. DeFi 수익률 (/defi)
- 수익률 풀 테이블
- 체인별 필터
- APY 정렬
- 스테이블코인 풀

### 4. 에어드랍 (/airdrops)
- 활성 에어드랍 목록
- 예정 에어드랍
- 참여 요구사항
- 난이도별 필터
- 최신 펀딩 정보

## 컴포넌트 구조

```
src/
├── components/
│   ├── common/
│   │   ├── Header.tsx
│   │   ├── Footer.tsx
│   │   ├── Loading.tsx
│   │   └── ErrorBoundary.tsx
│   ├── dashboard/
│   │   ├── MarketOverview.tsx
│   │   ├── CoinTable.tsx
│   │   ├── TrendingCoins.tsx
│   │   └── TopPools.tsx
│   ├── coin/
│   │   ├── PriceChart.tsx
│   │   ├── CoinInfo.tsx
│   │   ├── CoinPools.tsx
│   │   └── Prediction.tsx
│   ├── defi/
│   │   ├── PoolTable.tsx
│   │   ├── ChainFilter.tsx
│   │   └── PoolCard.tsx
│   └── airdrops/
│       ├── AirdropCard.tsx
│       ├── AirdropList.tsx
│       └── RaisesList.tsx
├── pages/
│   ├── Dashboard.tsx
│   ├── CoinDetail.tsx
│   ├── DeFi.tsx
│   └── Airdrops.tsx
├── hooks/
│   ├── useCrypto.ts
│   ├── useDefi.ts
│   ├── useAirdrops.ts
│   └── useNews.ts
└── services/
    └── api.ts
```

## 상태 관리

TanStack Query (React Query) 사용
- 서버 상태 캐싱
- 자동 백그라운드 리페치
- 로딩/에러 상태 관리
- 데이터 무효화

## 스타일링

Tailwind CSS 사용
- 다크 모드 지원
- 반응형 디자인
- 커스텀 컬러 팔레트 (크립토 테마)
