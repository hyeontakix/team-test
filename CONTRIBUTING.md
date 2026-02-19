# 기여 가이드

## 브랜치 전략

```
main          ← 항상 배포 가능한 상태 유지 (직접 push 금지)
└── feat/...  ← 새 기능
└── fix/...   ← 버그 수정
└── chore/... ← 설정·의존성·문서 변경
└── refactor/...  ← 리팩터링
```

### 브랜치 이름 예시

```
feat/add-map-view
fix/plan-delete-error
chore/update-dependencies
refactor/ai-client-cleanup
```

## 작업 흐름

1. `main`에서 새 브랜치 생성
   ```bash
   git switch main && git pull
   git switch -c feat/my-feature
   ```
2. 작업 후 커밋 (작은 단위로)
3. PR 생성 → CI 자동 실행 (lint + test + build)
4. 리뷰 승인 후 Squash merge

## 커밋 메시지 규칙

```
feat: 새 기능 추가
fix: 버그 수정
chore: 설정·의존성 변경
docs: 문서 수정
test: 테스트 추가·수정
refactor: 기능 변경 없는 코드 개선
```

## 로컬 개발 환경 설정

```bash
# 의존성 설치
npm ci

# 환경 변수 설정
cp .env.example .env

# DB 초기화
npm run db:migrate
npm run db:seed

# 개발 서버 시작
npm run dev
```

## 테스트 실행

```bash
npm test            # 유닛 테스트 (Vitest)
npm run test:e2e    # E2E 테스트 (Playwright)
npm run build       # 빌드 확인
```

> PR을 올리기 전에 반드시 `npm test`와 `npm run build`가 로컬에서 통과하는지 확인해주세요.
