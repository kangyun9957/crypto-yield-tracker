# 01. 프로젝트 개요

## 프로젝트명
Crypto Yield Tracker - 크립토 수익률 추적 및 에어드랍 정보 플랫폼

## 목적
- 암호화폐 시장의 최신 정보를 종합적으로 제공
- CEX/DEX의 가격 및 수익률 정보 통합
- 에어드랍 기회 추적 및 알림
- 수익률 예측 분석 제공

## 기술 스택

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Language**: TypeScript
- **Caching**: node-cache (인메모리)
- **HTTP Client**: Axios

### Frontend
- **Framework**: React 18 + Vite
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Charts**: Recharts
- **State Management**: TanStack Query (React Query)
- **Routing**: React Router v6

### 외부 API
- **CoinGecko**: 암호화폐 가격, 시장 데이터
- **DeFiLlama**: DEX 풀, TVL, 수익률 정보
- **CryptoPanic**: 뉴스 피드

## 프로젝트 구조
```
crypto-yield-tracker/
├── backend/
│   ├── src/
│   │   ├── routes/          # API 라우트
│   │   ├── services/        # 비즈니스 로직
│   │   ├── types/           # TypeScript 타입
│   │   ├── utils/           # 유틸리티 함수
│   │   └── index.ts         # 진입점
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── components/      # React 컴포넌트
│   │   ├── pages/           # 페이지 컴포넌트
│   │   ├── hooks/           # 커스텀 훅
│   │   ├── services/        # API 클라이언트
│   │   ├── types/           # TypeScript 타입
│   │   └── App.tsx          # 앱 진입점
│   ├── package.json
│   └── vite.config.ts
└── docs/                    # 프로젝트 문서
```

## 주요 기능
1. 실시간 암호화폐 가격 대시보드
2. 코인 상세 정보 페이지
3. DEX 수익률(APY) 비교
4. 에어드랍 정보 및 가이드
5. 수익률 예측 분석
6. 뉴스 피드
