# GoToJob - 개발자 채용정보 크롤링 & 지원 관리 도구

개발자를 위한 채용정보 자동 크롤링 및 지원 이력 관리 웹 애플리케이션입니다.

## 🚀 주요 기능

- **실제 채용정보 크롤링**: Indeed, 잡코리아, 사람인에서 실시간 키워드 기반 채용정보 수집
- **자동 스케줄링**: 2시간마다 자동 크롤링 수행 (Vercel Cron Jobs)
- **지원 이력 관리**: 지원한 회사 목록 및 상세 정보 관리 (아코디언 UI)
- **PDF 파일 관리**: 이력서, 자기소개서, 포트폴리오 업로드 및 IndexedDB 저장
- **로컬 데이터 저장**: 브라우저 로컬 스토리지를 통한 영구 데이터 유지
- **반응형 디자인**: 모바일 및 데스크톱 환경 완벽 지원
- **관리자 대시보드**: 크롤링 테스트 및 모니터링 도구
- **유연한 크롤링 모드**: 실제 크롤링 / 테스트 데이터 모드 선택 가능

## 🛠️ 기술 스택

- **Frontend**: Next.js, React, TypeScript
- **UI**: Material-UI (MUI)
- **데이터 저장**: LocalStorage, IndexedDB (Dexie)
- **크롤링**: Axios, Cheerio
- **배포**: Vercel

## 📦 설치 및 실행

### 1. 의존성 설치
```bash
npm install
```

### 2. 개발 서버 실행
```bash
npm run dev
```

### 3. 빌드
```bash
npm run build
```

### 4. 프로덕션 서버 실행
```bash
npm start
```

## 🎯 사용법

### 1. 키워드 검색
- **기본 키워드**: `C#`, `C++`, `신입 개발자`, `1년 이하 개발자`, `backend`
- **사용자 정의**: 키워드 추가/삭제 가능
- **크롤링 모드**: 실제 크롤링 / 테스트 데이터 모드 선택
- **자동 업데이트**: 2시간마다 백그라운드에서 자동 크롤링

### 2. 채용정보 확인
- **페이징**: 10개씩 페이징으로 채용정보 표시
- **상세 정보**: 회사명, 채용기간, 담당자 정보, 연봉, 위치
- **원본 링크**: 각 채용공고의 원본 사이트로 바로 이동
- **실시간 데이터**: 최신 채용정보 실시간 업데이트

### 3. 지원하기
- **간편 지원**: 각 회사별 `+` 버튼으로 원클릭 지원
- **파일 관리**: PDF 파일 첨부 (이력서, 자기소개서, 포트폴리오)
- **메모 기능**: 지원 시 개인 메모 작성
- **자동 이동**: 지원 완료 시 자동으로 지원 목록으로 이동

### 4. 지원 이력 관리
- **우측 패널**: 지원한 회사 목록 한눈에 확인
- **아코디언 UI**: 클릭으로 상세 정보 펼침/접기
- **완전한 기록**: 첨부파일, 지원일, 메모, 회사 정보 모두 보관
- **영구 저장**: 브라우저를 닫아도 데이터 유지

### 5. 데이터 관리
- **자동 백업**: 브라우저 로컬 저장소에 자동 저장
- **수동 백업**: JSON 파일로 데이터 내보내기
- **데이터 복원**: 백업 파일로부터 데이터 가져오기
- **선택적 삭제**: 필요시 전체 데이터 삭제

### 6. 관리자 기능 (`/admin`)
- **크롤링 테스트**: 수동으로 크롤링 테스트 실행
- **결과 분석**: 소스별 크롤링 결과 분석
- **스케줄링 모니터링**: 자동 크롤링 상태 확인
- **실시간 로그**: 크롤링 과정 실시간 모니터링

## 🔧 주요 구성요소

### 컴포넌트
- `SearchBar`: 키워드 입력 및 검색 인터페이스
- `CompanyList`: 채용정보 목록 표시
- `AppliedJobsPanel`: 지원한 회사 관리 패널
- `ApplicationModal`: 지원 모달 다이얼로그

### 라이브러리
- `LocalStorage`: 회사 정보 및 지원 이력 관리
- `FileManager`: IndexedDB를 통한 파일 저장 관리
- `JobCrawler`: 각 사이트별 크롤링 로직

### API 엔드포인트
- `/api/crawl`: 수동 채용정보 크롤링
- `/api/scheduled-crawl`: 자동 스케줄링 크롤링 (Vercel Cron)
- `/api/test-crawl`: 개발/테스트용 크롤링 API

## ⚠️ 주의사항

### 크롤링 정책
- 각 사이트의 robots.txt를 준수해야 합니다
- User-Agent 헤더를 적절히 설정하여 봇 차단을 방지합니다
- 과도한 요청으로 인한 서버 부하를 방지하기 위해 요청 간격을 둡니다

### 법적 고려사항
- 개인 사용 목적에 한정됩니다
- 상업적 사용은 금지됩니다
- 크롤링한 데이터의 재배포는 금지됩니다

### 개인정보 보호
- 모든 데이터는 브라우저 로컬에 저장됩니다
- 서버로 개인정보가 전송되지 않습니다
- 브라우저 쿠키 및 로컬 스토리지 정리 시 데이터가 삭제됩니다

## 🚀 배포 (Vercel)

### 1. Vercel 계정 연결
```bash
npx vercel
```

### 2. 환경 변수 설정 (필수)
Vercel 대시보드의 Settings > Environment Variables에서 다음 설정:

```bash
# 스케줄링 보안 키 (반드시 안전한 랜덤 문자열 사용)
CRON_SECRET=your-secure-random-string-here-min-32-chars

# 크롤링할 키워드 (쉼표로 구분)
CRAWL_KEYWORDS=C#,C++,신입 개발자,1년 이하 개발자,backend,React,Node.js

# 환경 설정
NODE_ENV=production
```

### 3. 자동 배포
- **GitHub 연결**: GitHub 저장소와 연결 시 자동 배포
- **브랜치 배포**: `main` 브랜치 푸시 시 자동 빌드 및 배포
- **Cron Jobs**: vercel.json에 설정된 스케줄링이 자동 활성화

### 4. 배포 후 확인
1. **기본 기능**: `https://your-app.vercel.app`에서 웹앱 정상 작동 확인
2. **관리자 페이지**: `https://your-app.vercel.app/admin`에서 크롤링 테스트
3. **Vercel 대시보드**: Functions 탭에서 크롤링 로그 모니터링
4. **스케줄링 확인**: 2시간 후 자동 크롤링 작동 여부 확인

### 5. 모니터링 및 디버깅
- **Vercel Functions**: 실시간 로그 및 오류 추적
- **Admin Dashboard**: `/admin`에서 수동 테스트 및 결과 분석
- **로그 분석**: 크롤링 성공률 및 오류 패턴 모니터링

## 📝 개발 모드

개발 환경에서는 실제 크롤링 대신 Mock 데이터를 사용하여 테스트할 수 있습니다.

```typescript
// utils/mockData.ts에서 테스트 데이터 생성
const mockCompanies = generateMockCompanies(keywords);
```

## 🔄 자동 크롤링

- 30분마다 자동으로 크롤링 실행
- 마지막 사용된 키워드로 자동 검색
- 백그라운드에서 실행되어 사용자 경험 방해하지 않음

## 📊 데이터 구조

### Company (회사 정보)
```typescript
interface Company {
  id: string;
  name: string;
  period: string;
  hrContact: {
    name: string;
    phone: string;
    email: string;
  };
  salary: string;
  location: string;
  applied: boolean;
  appliedDate?: string;
  originalLink: string;
  crawledDate: string;
}
```

### ApplicationHistory (지원 이력)
```typescript
interface ApplicationHistory {
  companyId: string;
  company: Company;
  appliedDate: string;
  attachments: {
    resume?: string;
    coverLetter?: string;
    portfolio?: string;
  };
  notes: string;
}
```

## 🛡️ 보안 고려사항

- 파일 업로드는 PDF만 허용 (5MB 제한)
- 클라이언트 측에서만 데이터 처리
- XSS 방지를 위한 입력값 검증
- CORS 정책 준수

## 🤝 기여하기

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 라이센스

개인 사용 목적에 한정하여 자유롭게 사용 가능합니다.

## 📞 지원

문제가 발생하거나 개선 사항이 있으시면 GitHub Issues를 통해 제보해 주세요.