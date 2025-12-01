pipeline {
    agent any

    environment {
        DOCKER_REGISTRY = 'your-registry.com'  // Docker Hub 또는 사설 레지스트리
        IMAGE_NAME = 'crypto-yield-tracker'
        VERSION = "${BUILD_NUMBER}"
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Install Dependencies') {
            parallel {
                stage('Backend') {
                    steps {
                        dir('backend') {
                            sh 'npm ci'
                        }
                    }
                }
                stage('Frontend') {
                    steps {
                        dir('frontend') {
                            sh 'npm ci'
                        }
                    }
                }
            }
        }

        stage('Build') {
            parallel {
                stage('Backend Build') {
                    steps {
                        dir('backend') {
                            sh 'npm run build'
                        }
                    }
                }
                stage('Frontend Build') {
                    steps {
                        dir('frontend') {
                            sh 'npm run build'
                        }
                    }
                }
            }
        }

        stage('Test') {
            steps {
                echo 'Running tests...'
                // sh 'npm test'  // 테스트 추가 시 활성화
            }
        }

        stage('Docker Build') {
            steps {
                script {
                    // 백엔드 이미지 빌드
                    sh "docker build -t ${DOCKER_REGISTRY}/${IMAGE_NAME}-backend:${VERSION} ./backend"
                    sh "docker tag ${DOCKER_REGISTRY}/${IMAGE_NAME}-backend:${VERSION} ${DOCKER_REGISTRY}/${IMAGE_NAME}-backend:latest"

                    // 프론트엔드 이미지 빌드
                    sh "docker build -t ${DOCKER_REGISTRY}/${IMAGE_NAME}-frontend:${VERSION} ./frontend"
                    sh "docker tag ${DOCKER_REGISTRY}/${IMAGE_NAME}-frontend:${VERSION} ${DOCKER_REGISTRY}/${IMAGE_NAME}-frontend:latest"
                }
            }
        }

        stage('Docker Push') {
            steps {
                script {
                    withCredentials([usernamePassword(credentialsId: 'docker-credentials', usernameVariable: 'DOCKER_USER', passwordVariable: 'DOCKER_PASS')]) {
                        sh "echo ${DOCKER_PASS} | docker login ${DOCKER_REGISTRY} -u ${DOCKER_USER} --password-stdin"

                        sh "docker push ${DOCKER_REGISTRY}/${IMAGE_NAME}-backend:${VERSION}"
                        sh "docker push ${DOCKER_REGISTRY}/${IMAGE_NAME}-backend:latest"
                        sh "docker push ${DOCKER_REGISTRY}/${IMAGE_NAME}-frontend:${VERSION}"
                        sh "docker push ${DOCKER_REGISTRY}/${IMAGE_NAME}-frontend:latest"
                    }
                }
            }
        }

        stage('Deploy') {
            steps {
                script {
                    // SSH로 서버에 접속하여 배포
                    sshagent(['deploy-server-key']) {
                        sh '''
                            ssh -o StrictHostKeyChecking=no user@your-server.com << 'EOF'
                                cd /opt/crypto-yield-tracker
                                docker-compose pull
                                docker-compose up -d
                                docker system prune -f
                            EOF
                        '''
                    }
                }
            }
        }
    }

    post {
        success {
            echo 'Deployment successful!'
            // Slack/Discord 알림 등 추가 가능
        }
        failure {
            echo 'Deployment failed!'
        }
        always {
            // 워크스페이스 정리
            cleanWs()
        }
    }
}
