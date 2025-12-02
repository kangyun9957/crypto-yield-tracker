# Crypto Yield Tracker

Web3 Degen을 위한 크립토 수익률 추적 및 에어드랍 정보 플랫폼

## 주요 기능

- **실시간 시장 데이터** - 코인 가격, 시가총액, 거래량
- **DeFi 수익률 비교** - 200+ 풀 APY 비교, 체인별 필터
- **에어드랍 헌터** - 활성/예정 에어드랍, 참여 가이드
- **토큰 스캐너** - 신규 토큰 탐지, 허니팟/러그 체크
- **스마트머니 트래커** - 고래 움직임 추적
- **가스 트래커** - 실시간 가스 가격
- **AI 가격 예측** - 기술적 분석 기반 예측

## 기술 스택

### Backend
- Node.js + Express + TypeScript
- node-cache (인메모리 캐싱)
- Axios (HTTP 클라이언트)

### Frontend
- React 18 + TypeScript + Vite
- Tailwind CSS
- TanStack Query (React Query)
- Recharts

### 외부 API
- CoinGecko - 코인 가격/시장 데이터
- DeFiLlama - DeFi TVL, 수익률, 에어드랍
- DEX Screener - 신규 토큰, 페어 정보
- GoPlusLabs - 토큰 보안 분석
- Etherscan - 가스, 트랜잭션

## 빠른 시작

### 요구사항
- Node.js 18+
- npm

### 설치

```bash
# 의존성 설치
cd backend && npm install
cd ../frontend && npm install
```

### 환경 변수

```bash
# backend/.env
PORT=3001
ETHERSCAN_API_KEY=your_key  # 선택
```

### 실행

```bash
# 터미널 1: 백엔드
cd backend && npm run dev

# 터미널 2: 프론트엔드
cd frontend && npm run dev
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:3001

## Docker 배포

```bash
# 빌드 및 실행
docker-compose up --build

# 백그라운드 실행
docker-compose up -d
```

## API 엔드포인트

### 시장
```
GET /api/market/overview     - 시장 개요
GET /api/market/trending     - 트렌딩 코인
```

### 암호화폐
```
GET /api/crypto/list         - 코인 목록
GET /api/crypto/:id          - 코인 상세
GET /api/crypto/:id/history  - 가격 히스토리
GET /api/crypto/search?q=    - 검색
```

### DeFi
```
GET /api/defi/pools          - 수익률 풀
GET /api/defi/top-apy        - 최고 APY 풀
GET /api/defi/stablecoin-pools - 스테이블코인 풀
```

### 에어드랍
```
GET /api/airdrops            - 전체 목록
GET /api/airdrops/active     - 활성 에어드랍
GET /api/airdrops/upcoming   - 예정 에어드랍
```

### Degen 기능
```
GET /api/degen/airdrops/live - 실시간 에어드랍
GET /api/degen/tokens/new    - 신규 토큰
GET /api/degen/tokens/security/:chain/:address - 토큰 보안
GET /api/degen/gas           - 가스 가격
GET /api/degen/whales/:token - 고래 트랜잭션
```

## 프로젝트 구조

```
crypto-yield-tracker/
├── backend/
│   ├── src/
│   │   ├── routes/          # API 라우트
│   │   ├── services/        # 비즈니스 로직
│   │   ├── types/           # TypeScript 타입
│   │   └── index.ts         # 서버 진입점
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/      # React 컴포넌트
│   │   ├── pages/           # 페이지
│   │   ├── hooks/           # 커스텀 훅
│   │   └── services/        # API 클라이언트
│   ├── Dockerfile
│   └── package.json
├── docs/                    # 프로젝트 문서
├── docker-compose.yml
├── Jenkinsfile
└── README.md
```

## 문서

- [01-project-overview.md](docs/01-project-overview.md) - 프로젝트 개요
- [02-backend-setup.md](docs/02-backend-setup.md) - 백엔드 설정
- [03-frontend-setup.md](docs/03-frontend-setup.md) - 프론트엔드 설정
- [04-implementation-tasks.md](docs/04-implementation-tasks.md) - 구현 작업 목록
- [05-quick-start.md](docs/05-quick-start.md) - 빠른 시작
- [06-deployment-docker-jenkins.md](docs/06-deployment-docker-jenkins.md) - Docker/Jenkins 배포
- [07-web3-degen-features.md](docs/07-web3-degen-features.md) - Degen 기능 기획
- [08-api-integration-guide.md](docs/08-api-integration-guide.md) - API 연동 가이드

## 라이선스

MIT
