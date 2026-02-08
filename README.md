# 여행 추천 및 일정 생성 웹 서비스

여행지 추천, 관광지/맛집 정보 제공, AI 기반 여행 일정 자동 생성 웹 서비스입니다. 로컬 AI(Ollama)를 활용하여 사용자 맞춤형 여행 계획을 생성합니다.

## 기술 스택

- **프레임워크**: Next.js 16 (App Router, TypeScript)
- **스타일링**: Tailwind CSS 4
- **데이터베이스**: SQLite (better-sqlite3 + Drizzle ORM)
- **AI**: Ollama (llama3:8b) - 로컬 AI 추론
- **유효성 검증**: Zod v4
- **테스트**: Vitest

## 사전 요구사항

- **Node.js** 18 이상
- **Ollama** (선택사항) - AI 일정 생성에 사용. 미설치 시 데이터베이스 기반 폴백 일정이 자동 생성됩니다.

## 설치 및 실행

```bash
# 1. 저장소 클론
git clone <repository-url>
cd team-test

# 2. 의존성 설치
npm install

# 3. 환경 변수 설정
cp .env.example .env

# 4. 데이터베이스 마이그레이션
npm run db:migrate

# 5. 초기 데이터 시딩 (여행지 10곳, 관광지/맛집 약 40곳)
npm run db:seed

# 6. 개발 서버 실행
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000)으로 접속합니다.

## 사용 가능한 스크립트

| 스크립트 | 설명 |
|---|---|
| `npm run dev` | 개발 서버 실행 (http://localhost:3000) |
| `npm run build` | 프로덕션 빌드 |
| `npm start` | 프로덕션 서버 실행 |
| `npm run lint` | ESLint 코드 검사 |
| `npm run db:generate` | Drizzle 스키마 변경사항으로 마이그레이션 파일 생성 |
| `npm run db:migrate` | 대기 중인 마이그레이션 실행 |
| `npm run db:seed` | 초기 데이터 시딩 |
| `npm test` | 테스트 실행 |
| `npm run test:watch` | 테스트 감시 모드 실행 |

## 프로젝트 구조

```
src/
├── app/                    # Next.js App Router
│   ├── api/                # API 엔드포인트
│   │   ├── ai/             # Ollama AI 연동 (generate, chat)
│   │   ├── destinations/   # 여행지 API
│   │   ├── recommend/      # 추천 엔진
│   │   └── plan/           # 일정 생성 (메인 AI 진입점)
│   ├── destinations/       # 여행지 목록/상세 페이지
│   ├── plan/               # 일정 생성 페이지
│   ├── my/                 # 내 일정 페이지
│   └── recommend/          # 추천 페이지
├── components/             # 재사용 가능한 UI 컴포넌트
├── hooks/                  # 커스텀 훅 (SSE 스트리밍 등)
├── lib/
│   ├── ai/                 # Ollama 클라이언트, 프롬프트, 파싱, 캐싱, 폴백
│   ├── db/                 # DB 스키마, 쿼리, 마이그레이션
│   └── session.ts          # 쿠키 기반 세션 관리
└── types/                  # TypeScript 타입 정의

scripts/                    # 시딩 스크립트
drizzle/                    # 마이그레이션 파일
data/                       # SQLite 데이터베이스 파일
```

## 환경 변수

`.env.example` 파일을 참고하여 `.env` 파일을 생성합니다.

| 변수 | 설명 | 기본값 |
|---|---|---|
| `OLLAMA_HOST` | Ollama 서버 주소 | `http://localhost:11434` |
| `OLLAMA_MODEL` | 사용할 AI 모델 | `llama3:8b` |

## AI 폴백

Ollama가 설치되지 않았거나 실행 중이 아닌 경우, 서비스는 자동으로 데이터베이스에 저장된 관광지/맛집 정보를 기반으로 폴백 일정을 생성합니다. AI 기능 없이도 기본적인 일정 생성이 가능합니다.
