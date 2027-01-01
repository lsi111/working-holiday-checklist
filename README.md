# 워킹홀리데이 체크리스트 (Working Holiday Checklist)

[![GitHub Pages](https://img.shields.io/badge/Web%20App-Live%20Checklist-2563eb?style=flat-square&logo=github)](https://lsi111.github.io/working-holiday-checklist/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green?style=flat-square)](./LICENSE)

워킹홀리데이 **출국 준비(D-90 ~ D-Day)부터 짐 싸기, 현지 초기 정착, 귀국 정리까지** 한 번에 관리할 수 있는 체크리스트 & 국가별 핵심 가이드 레포지토리입니다.

전 국가 공통 항목과 주요 9개국(**호주·캐나다·일본·뉴질랜드·영국·독일·아일랜드·프랑스·스페인**) 핵심 절차, 그리고 **36개 주요 도시/지역의 추천 동네·참고 주거비·일자리·생활 팁**을 모두 담았습니다. **마크다운 문서**와 **브라우저에서 바로 체크할 수 있는 인터랙티브 웹 앱** 두 가지 형태로 제공합니다.

> [!IMPORTANT]
> 비자 신청 기간, 쿼터(모집 인원), 수수료, 보험 요건, 거주 등록 규정은 수시로 변경될 수 있습니다. 실제 신청·출국 전 반드시 각국 **대사관·이민성·외교부 워킹홀리데이 인포센터**의 최신 공식 공지를 확인하세요.

---

## 바로 사용하기 (3가지 방법)

### 1. 인터랙티브 웹 체크리스트 (추천)
별도 설치 없이 브라우저에서 바로 국가를 선택하고 체크 상태를 자동 저장(`localStorage`)할 수 있습니다.
- **[웹 체크리스트 열기 → `https://lsi111.github.io/working-holiday-checklist/`](https://lsi111.github.io/working-holiday-checklist/)**
- 주요 기능: 국가 및 **거주 예정 지역(도시) 선택**(직접 입력 포함), **✨ 1분 도시 추천 퀴즈(36개 도시 매칭)**, **9개국 한눈에 비교 모달**, **국가별 인터랙티브 지도(도시 핀 클릭 선택)**, **예산 · 필요경비 계산기 & 국가별 준비 서비스 비교 가이드**, **✈️ 보딩패스 이미지 저장(1:1·9:16 PNG)**, **📅 출국 타임라인 캘린더(.ics) 내보내기**, **📱 PC→모바일 QR 상태 동기화**, **9개국 정적 SEO 랜딩 페이지(`/au/`~`/es/`)**, **카페·블로그·카톡 서식 복사 / 노션·마크다운 복사 / URL 링크 공유**, **PWA 오프라인 지원**, D-Day 연동 `지금 바로 할 일 Top 3`, 좌측 1클릭 단일 단계 보기, 다크 모드 및 인쇄 지원.

### 2. GitHub Issue로 관리하기
이 레포지토리를 Fork한 뒤 **Issues → New Issue → "내 워킹홀리데이 체크리스트"** 템플릿을 사용하면, GitHub 이슈 안에서 진행률을 추적할 수 있습니다.
- 템플릿 파일: [`.github/ISSUE_TEMPLATE/my-wh-checklist.md`](./.github/ISSUE_TEMPLATE/my-wh-checklist.md)

### 3. 마크다운 문서 Fork / Clone 하기
노션, 옵시디언, VS Code 등에서 아래 체크리스트 파일을 복사해 직접 편집하고 체크할 수 있습니다.

---

## 문서 목차

### 단계별 공통 체크리스트
| 단계 | 문서 | 주요 내용 |
| :--- | :--- | :--- |
| 출국 전 | [`checklists/01-pre-departure.md`](./checklists/01-pre-departure.md) | D-90 ~ 출국일 타임라인 (비자, 보험, 항공권, 서류, 금융, 통신) |
| 짐 싸기 | [`checklists/02-packing-list.md`](./checklists/02-packing-list.md) | 기내 필수 서류, 전자기기, 의류, 상비약, 한국 식품, 수하물 주의사항 |
| 현지 정착 | [`checklists/03-arrival-settlement.md`](./checklists/03-arrival-settlement.md) | 입국 후 1~2주 (유심, 은행, 세금번호/거주등록, 교통카드, 집·구직) |
| 현지 생활 | [`checklists/05-daily-living.md`](./checklists/05-daily-living.md) | 주거·살림, 식생활·장보기, 건강·안전, 금융·가계부, 교통, 노동권리, 커뮤니티, 여가 |
| 예산·경비 | [`checklists/06-budget-expenses.md`](./checklists/06-budget-expenses.md) | 출국 전·초기 정착·비상금, 9개국 잔고증명 참고 기준 및 실전 자금 관리 |
| 귀국 준비 | [`checklists/04-returning-home.md`](./checklists/04-returning-home.md) | 세금 환급/연금 정산, 각종 해지, 보증금 정산, 전출신고, 짐 처분 |

### 국가별 핵심 가이드
| 국가 | 문서 | 핵심 키워드 |
| :--- | :--- | :--- |
| 호주 (Australia) | [`countries/australia.md`](./countries/australia.md) | Subclass 417, TFN, ABN, Superannuation(DASP), 88일 세컨·서드 비자, RSA/White Card |
| 캐나다 (Canada) | [`countries/canada.md`](./countries/canada.md) | IEC 풀/ITA, 바이오메트릭스, POE 레터, Work Permit, SIN, 주별 의료보험 |
| 일본 (Japan) | [`countries/japan.md`](./countries/japan.md) | 분기별 대사관 신청, 재류카드, 14일 이내 전입신고, 국민건강보험, 마이넘버, 유초은행 |
| 뉴질랜드 (New Zealand) | [`countries/new-zealand.md`](./countries/new-zealand.md) | 연간 쿼터 온라인 신청, X-ray 신체검사, IRD 번호, 은행 계좌, 중고차 WOF/REGO |
| 영국 (UK) | [`countries/uk.md`](./countries/uk.md) | YMS 추첨/신청, IHS 의료비, eVisa & Share Code, NIN, 은행 계좌 |
| 독일 (Germany) | [`countries/germany.md`](./countries/germany.md) | 대사관 신청·재정증명·보험, 14일 이내 Anmeldung, Wohnungsgeberbestätigung, Steuer-ID |
| 아일랜드 (Ireland) | [`countries/ireland.md`](./countries/ireland.md) | WHA, IRP 등록, PPSN, Emergency Tax 해제, Leap Card, Daft.ie 주거난 주의 |
| 프랑스 (France) | [`countries/france.md`](./countries/france.md) | VVT, France-Visas, RIB, Sécurité Sociale, 주택보험 의무, Préavis 해지 |
| 스페인 (Spain) | [`countries/spain.md`](./countries/spain.md) | Movilidad Juvenil, 아포스티유·무공제 보험, Empadronamiento, NIE/TIE, NUSS |

---

## 디렉토리 구조

```text
working-holiday-checklist/
├── README.md
├── LICENSE
├── .gitignore
├── .github/
│   └── ISSUE_TEMPLATE/
│       └── my-wh-checklist.md
├── checklists/
│   ├── 01-pre-departure.md
│   ├── 02-packing-list.md
│   ├── 03-arrival-settlement.md
│   ├── 04-returning-home.md
│   ├── 05-daily-living.md
│   └── 06-budget-expenses.md
├── countries/
│   ├── australia.md
│   ├── canada.md
│   ├── japan.md
│   ├── new-zealand.md
│   ├── uk.md
│   ├── germany.md
│   ├── ireland.md
│   ├── france.md
│   └── spain.md
├── scripts/
│   └── build-seo.js         # 9개국 정적 SEO 랜딩 & sitemap.xml 생성기
└── docs/                    # GitHub Pages 정적 웹 앱 (빌드 불필요, PWA 오프라인 지원)
    ├── index.html
    ├── styles.css
    ├── data.js
    ├── config.js            # GA4 · Plausible · 구글/네이버 서치콘솔 통합 설정
    ├── partners.js          # 국가별 준비 서비스 비교 Config (제휴 URL 1줄 교체 구조)
    ├── quiz.js              # 1분 국가·도시 추천 퀴즈 매칭 로직
    ├── export-tools.js      # 보딩패스 · .ics 캘린더 · QR 동기화 · 커뮤니티 복사 · UTM
    ├── app.js
    ├── manifest.webmanifest
    ├── sw.js
    ├── robots.txt
    ├── sitemap.xml
    ├── au/ ca/ jp/ nz/ uk/ de/ ie/ fr/ es/   # 9개국 SEO 랜딩 페이지
    └── assets/              # OG 썸네일 & PWA 아이콘 (192/512)
```

---

## 운영 · 수익화 설정 (3분 가이드)

1. **분석 & 검색엔진 인증 (`docs/config.js`)**: `ga4MeasurementId`, `plausibleDomain`, `googleSiteVerification`, `naverSiteVerification`에 발급받은 값만 한 줄씩 입력하면 자동 반영됩니다.
2. **제휴 링크 연결 (`docs/partners.js`)**: 보험·eSIM·해외송금·숙소 제휴 계약 후 해당 항목의 `affiliateUrl` 필드만 채우면 `rel="sponsored"`와 제휴 고지가 자동으로 전환됩니다.
3. **국가별 SEO 페이지 재생성**: `docs/data.js` 또는 `docs/config.js` 수정 후 아래 명령어를 실행하면 9개국 랜딩 페이지와 `sitemap.xml`이 갱신됩니다.
   ```bash
   node scripts/build-seo.js
   ```

---

## 기여하기 (Contributing)

잘못된 정보, 바뀐 제도, 유용한 현지 팁이 있다면 언제든 Issue나 Pull Request로 공유해 주세요!
- **체크리스트 항목 수정/추가**: `checklists/*.md` 또는 `countries/*.md`와 함께 웹 앱 데이터 파일인 `docs/data.js`도 함께 업데이트해 주시면 좋습니다.
- **새 국가 가이드 추가**: `countries/` 아래에 동일한 형식(상단 공식 확인 유의사항 포함)으로 문서를 추가해 주세요.
- **참고할 만한 공식 포털**: [외교부 워킹홀리데이 인포센터](https://whic.mofa.go.kr/)에서 국가별 협정 및 최신 공지를 확인할 수 있습니다.

## 라이선스

이 프로젝트는 [MIT License](./LICENSE)에 따라 자유롭게 사용, 수정, 배포할 수 있습니다.
