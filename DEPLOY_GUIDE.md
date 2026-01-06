# Google Cloud Run Deployment Guide

이 문서는 Focus Timer 애플리케이션을 **Google Cloud Run**에 배포하는 방법을 설명합니다.

## 전제 조건
- Google Cloud Platform (GCP) 계정 및 프로젝트 생성
- `gcloud` SDK 설치 및 로그인 (`gcloud auth login`)
- Docker Desktop 실행 중

## 1. 프로젝트 설정 (최초 1회)

터미널에서 다음 명령어를 실행하여 GCP 프로젝트를 설정합니다.

```bash
# GCP 프로젝트 ID 설정 (예: my-focus-timer-project)
gcloud config set project [PROJECT_ID]

# Artifact Registry API 활성화
gcloud services enable artifactregistry.googleapis.com run.googleapis.com

# Docker 인증 구성
gcloud auth configure-docker
```

## 2. Docker 이미지 빌드 및 푸시

Google Cloud Artifact Registry를 사용하는 것이 권장됩니다. (예전의 GCR 대신)

```bash
# 1. 이미지 빌드 (로컬)
# 포맷: gcr.io/[PROJECT_ID]/[IMAGE_NAME]:[TAG]
docker build --platform linux/amd64 -t gcr.io/[PROJECT_ID]/focus-timer:v1 .

# 2. 이미지 푸시
docker push gcr.io/[PROJECT_ID]/focus-timer:v1
```

## 3. Cloud Run 배포

```bash
gcloud run deploy focus-timer \
  --image gcr.io/[PROJECT_ID]/focus-timer:v1 \
  --platform managed \
  --region asia-northeast3 \
  --allow-unauthenticated \
  --port 8080
```
* `asia-northeast3`: 서울 리전

## 4. 접속 확인
배포가 완료되면 터미널에 출력된 **Service URL** (예: `https://focus-timer-xxxxx-du.a.run.app`)로 접속하여 타이머를 확인합니다.

---

## Supabase 연동 참고사항
현재 앱은 `localStorage`를 사용하여 설정을 저장하므로, 배포된 웹사이트에 접속하더라도 **기기 간 설정 동기화는 되지 않습니다.**
어디서나 동일한 기록과 설정을 사용하려면 **Supabase Auth & Database** 연동 작업이 추가로 필요합니다.

1. `supabase-js` 라이브러리 설치
2. 로그인 기능 구현 (Google 로그인 등)
3. 타이머 설정 및 기록을 DB에 저장하도록 로직 수정

이 작업이 필요하면 말씀해 주세요!
