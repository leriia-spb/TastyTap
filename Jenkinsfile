pipeline {
    agent any

    tools {
        maven 'Maven 3.8.6'
        jdk 'JDK 17'
    }

    environment {
        DOCKER_REGISTRY = 'docker.io'
        IMAGE_NAME = 'fastfood-preorder'
        IMAGE_TAG = "${BUILD_NUMBER}"
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Build Backend') {
            steps {
                dir('backend') {
                    sh 'mvn clean package -DskipTests'
                }
            }
        }

        stage('Run Backend Tests') {
            steps {
                dir('backend') {
                    sh 'mvn test'
                }
            }
            post {
                always {
                    junit 'backend/target/surefire-reports/*.xml'
                }
            }
        }

        stage('Build Frontend') {
            steps {
                dir('frontend') {
                    sh 'npm install'
                    sh 'npm run build'
                }
            }
        }

        stage('Build Docker Images') {
            steps {
                parallel(
                    backend: {
                        dir('backend') {
                            sh "docker build -t ${IMAGE_NAME}-backend:${IMAGE_TAG} ."
                            sh "docker tag ${IMAGE_NAME}-backend:${IMAGE_TAG} ${IMAGE_NAME}-backend:latest"
                        }
                    },
                    frontend: {
                        dir('frontend') {
                            sh "docker build -t ${IMAGE_NAME}-frontend:${IMAGE_TAG} ."
                            sh "docker tag ${IMAGE_NAME}-frontend:${IMAGE_TAG} ${IMAGE_NAME}-frontend:latest"
                        }
                    }
                )
            }
        }

        stage('Run Integration Tests') {
            steps {
                sh 'docker-compose up -d'
                sh 'sleep 30'
                sh 'curl -f http://localhost:8080/health || exit 1'
                sh 'curl -f http://localhost:3000 || exit 1'
            }
            post {
                always {
                    sh 'docker-compose down'
                }
            }
        }

        stage('Deploy to Staging') {
            when {
                branch 'develop'
            }
            steps {
                sh 'kubectl apply -f k8s/staging/'
                sh "kubectl set image deployment/preorder-backend preorder-backend=${IMAGE_NAME}-backend:${IMAGE_TAG} -n staging"
                sh "kubectl set image deployment/preorder-frontend preorder-frontend=${IMAGE_NAME}-frontend:${IMAGE_TAG} -n staging"
            }
        }

        stage('Deploy to Production') {
            when {
                branch 'main'
            }
            steps {
                input message: 'Deploy to production?', ok: 'Deploy'
                sh 'kubectl apply -f k8s/production/'
                sh "kubectl set image deployment/preorder-backend preorder-backend=${IMAGE_NAME}-backend:${IMAGE_TAG} -n production"
                sh "kubectl set image deployment/preorder-frontend preorder-frontend=${IMAGE_NAME}-frontend:${IMAGE_TAG} -n production"
            }
        }
    }

    post {
        success {
            echo 'Pipeline completed successfully!'
        }
        failure {
            echo 'Pipeline failed!'
        }
        always {
            cleanWs()
        }
    }
}