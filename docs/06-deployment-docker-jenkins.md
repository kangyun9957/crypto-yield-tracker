# 06. Docker + Jenkins 배포 가이드

## Spring Boot vs Node.js 배포 비교

```
Spring Boot 배포:
mvn package → JAR 생성 → Docker 이미지 빌드 → 배포

Node.js 배포:
npm run build → dist 생성 → Docker 이미지 빌드 → 배포
```

**동일한 CI/CD 파이프라인 구조를 사용합니다.**

---

## 로컬에서 Docker 테스트

### 1. Docker Compose로 실행
```bash
# 빌드 및 실행
docker-compose up --build

# 백그라운드 실행
docker-compose up -d --build

# 로그 확인
docker-compose logs -f

# 중지
docker-compose down
```

### 2. 접속
- 프론트엔드: http://localhost
- 백엔드 API: http://localhost:3001

---

## Jenkins 파이프라인 설정

### 1. Jenkins 준비사항
- Docker 플러그인 설치
- Node.js 플러그인 설치
- Credentials 설정:
  - `docker-credentials`: Docker 레지스트리 로그인 정보
  - `deploy-server-key`: 배포 서버 SSH 키

### 2. 파이프라인 생성
1. Jenkins → 새 아이템 → Pipeline
2. Pipeline script from SCM 선택
3. Git URL 입력
4. Script Path: `Jenkinsfile`

### 3. 파이프라인 단계
```
1. Checkout       - 코드 체크아웃
2. Install        - npm ci (의존성 설치)
3. Build          - npm run build (빌드)
4. Test           - 테스트 실행
5. Docker Build   - 이미지 빌드
6. Docker Push    - 레지스트리에 푸시
7. Deploy         - 서버에 배포
```

---

## 서버 배포 환경 설정

### 1. 서버에 Docker 설치
```bash
# Ubuntu/Debian
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER

# Docker Compose 설치
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose
```

### 2. 배포 디렉토리 생성
```bash
sudo mkdir -p /opt/crypto-yield-tracker
cd /opt/crypto-yield-tracker

# docker-compose.prod.yml 생성
cat > docker-compose.yml << 'EOF'
version: '3.8'

services:
  backend:
    image: your-registry.com/crypto-yield-tracker-backend:latest
    container_name: crypto-backend
    restart: unless-stopped
    ports:
      - "3001:3001"
    environment:
      - NODE_ENV=production
    networks:
      - crypto-network

  frontend:
    image: your-registry.com/crypto-yield-tracker-frontend:latest
    container_name: crypto-frontend
    restart: unless-stopped
    ports:
      - "80:80"
    depends_on:
      - backend
    networks:
      - crypto-network

networks:
  crypto-network:
    driver: bridge
EOF
```

### 3. 수동 배포
```bash
# 레지스트리 로그인
docker login your-registry.com

# 최신 이미지 pull 및 실행
docker-compose pull
docker-compose up -d
```

---

## Docker Hub 사용 시

### Jenkinsfile 수정
```groovy
environment {
    DOCKER_REGISTRY = 'docker.io'  // Docker Hub
    IMAGE_NAME = 'yourusername/crypto-yield-tracker'
}
```

### 로컬에서 빌드 & 푸시
```bash
# 로그인
docker login

# 빌드
docker build -t yourusername/crypto-backend:latest ./backend
docker build -t yourusername/crypto-frontend:latest ./frontend

# 푸시
docker push yourusername/crypto-backend:latest
docker push yourusername/crypto-frontend:latest
```

---

## HTTPS 적용 (Nginx + Let's Encrypt)

```bash
# certbot 설치
sudo apt install certbot python3-certbot-nginx

# SSL 인증서 발급
sudo certbot --nginx -d yourdomain.com
```

---

## 요약

| Spring Boot | Node.js |
|-------------|---------|
| `mvn package` | `npm run build` |
| `target/*.jar` | `dist/` |
| `openjdk:17` | `node:18-alpine` |
| `java -jar` | `node dist/index.js` |

**Jenkins 파이프라인 구조는 동일합니다!**
