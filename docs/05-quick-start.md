# 05. 빠른 시작 가이드

## 사전 요구사항
- Node.js 18+
- npm 또는 yarn

## 설치

### 1. 의존성 설치

```bash
# 루트 디렉토리에서
npm install

# 또는 개별 설치
cd backend && npm install
cd ../frontend && npm install
```

### 2. 환경 변수 설정

```bash
# backend/.env 파일 생성
cp backend/.env.example backend/.env
```

### 3. 개발 서버 실행

```bash
# 백엔드와 프론트엔드 동시 실행
npm run dev

# 또는 개별 실행
# 터미널 1: 백엔드
cd backend && npm run dev

# 터미널 2: 프론트엔드
cd frontend && npm run dev
```

### 4. 접속

- 프론트엔드: http://localhost:3000
- 백엔드 API: http://localhost:3001

## 프로덕션 빌드

```bash
# 전체 빌드
npm run build

# 백엔드 실행
npm start
```

## 주요 기능

### 대시보드
- 전체 시장 개요 (시가총액, 거래량, BTC/ETH 도미넌스)
- 시가총액 상위 50개 코인 목록
- 7일 가격 스파크라인 차트
- 트렌딩 코인
- 최고 APY 풀
- 최신 뉴스

### 코인 상세
- 실시간 가격 및 변동률
- 인터랙티브 가격 차트 (7일/30일/90일/1년)
- 시장 데이터 (시가총액, 거래량, 공급량 등)
- AI 가격 예측 (7일/30일/90일)
- 관련 DeFi 풀

### DeFi 수익률
- 200개 이상의 수익률 풀 비교
- 체인별 필터
- APY/TVL 정렬
- 스테이블코인 풀 필터

### 에어드랍
- 활성/예정 에어드랍 목록
- 참여 요구사항
- 예상 가치
- 난이도별 필터
- 최신 펀딩 라운드 정보

## API 엔드포인트

```
GET /api/health              - 헬스 체크
GET /api/market/overview     - 시장 개요
GET /api/market/trending     - 트렌딩 코인
GET /api/crypto/list         - 코인 목록
GET /api/crypto/:id          - 코인 상세
GET /api/crypto/:id/history  - 가격 히스토리
GET /api/defi/pools          - 수익률 풀
GET /api/defi/top-apy        - 최고 APY 풀
GET /api/airdrops            - 에어드랍 목록
GET /api/airdrops/active     - 활성 에어드랍
GET /api/prediction/:id      - 가격 예측
GET /api/news                - 뉴스
```
