# 02. 백엔드 설정

## 설치 및 실행

### 의존성 설치
```bash
cd backend
npm install
```

### 개발 서버 실행
```bash
npm run dev
```

### 프로덕션 빌드
```bash
npm run build
npm start
```

## 환경 변수 (.env)
```
PORT=3001
CRYPTOPANIC_API_KEY=your_api_key  # 선택사항
```

## API 엔드포인트

### 시장 개요
- `GET /api/market/overview` - 전체 시장 개요
- `GET /api/market/trending` - 트렌딩 코인

### 암호화폐
- `GET /api/crypto/list?limit=100` - 시가총액 상위 코인 목록
- `GET /api/crypto/:id` - 코인 상세 정보
- `GET /api/crypto/:id/history?days=30` - 가격 히스토리
- `GET /api/crypto/search?q=bitcoin` - 코인 검색

### DeFi/DEX
- `GET /api/defi/pools?limit=100` - 수익률 풀 목록
- `GET /api/defi/pools/token/:symbol` - 토큰별 풀
- `GET /api/defi/pools/chain/:chain` - 체인별 풀
- `GET /api/defi/top-apy?minTvl=100000` - 최고 APY 풀
- `GET /api/defi/stablecoin-pools` - 스테이블코인 풀

### 에어드랍
- `GET /api/airdrops` - 전체 에어드랍 목록
- `GET /api/airdrops/active` - 활성 에어드랍
- `GET /api/airdrops/upcoming` - 예정 에어드랍
- `GET /api/airdrops/:id` - 에어드랍 상세
- `GET /api/airdrops/category/:category` - 카테고리별
- `GET /api/raises` - 최신 펀딩 정보

### 예측
- `GET /api/prediction/:tokenId` - 토큰 가격 예측

### 뉴스
- `GET /api/news?filter=all` - 최신 뉴스
- `GET /api/news/currency/:code` - 코인별 뉴스

## 서비스 모듈

### coingecko.ts
CoinGecko API 연동
- 시장 개요
- 코인 목록 및 상세
- 가격 히스토리
- 검색 및 트렌딩

### defi.ts
DeFiLlama API 연동
- 수익률 풀 데이터
- 체인별/토큰별 필터
- 스테이블코인 풀
- 프로토콜 TVL

### airdrops.ts
에어드랍 정보 관리
- 활성/예정 에어드랍
- 참여 요구사항
- 예상 가치
- 최신 펀딩 정보

### prediction.ts
가격 예측 분석
- 기술적 지표 (SMA, RSI)
- 변동성 분석
- 추세 분석
- 7일/30일/90일 예측

### news.ts
뉴스 피드
- CryptoPanic API 연동
- 코인별 뉴스 필터
