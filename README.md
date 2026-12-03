# GoodPlace (굿플레이스) — 실시간 웹 검색 기반 여행지 추천 웹 블로그

**GoodPlace**는 순수 **HTML, CSS, JavaScript**만으로 구현된 여행지 추천 웹 블로그 애플리케이션입니다.  
사용자가 랜딩 페이지의 검색창에 가고 싶은 여행지(예: 제주도, 경주, 여수, 도쿄, 파리 등)를 입력하면, 실시간 웹 검색을 통해 해당 지역에서 **대중적으로 인기가 많은 명소 5곳**을 선별하고, 마치 에디터가 직접 다녀온 것처럼 생생한 **여행 블로그 아티클**을 즉시 생성하여 화면에 출력합니다.

---

## 주요 기능

- **실시간 웹 검색 파이프라인**: 별도의 백엔드 서버나 API 키 없이 브라우저에서 직접 OpenStreetMap(Nominatim), 한국어/영어 Wikipedia MediaWiki API(지리 검색·키워드 검색·조회수 인기도 분석), Open-Meteo(실시간 현지 날씨)를 병렬 조회합니다.
- **대중 인기도 기반 베스트 5 선정**: 검색된 후보 명소에서 비관광 문서(인물, 행정구역, 사건 등)를 필터링하고, 최근 30일 조회수(Pageviews)·대표 사진 유무·관광 적합도·지리적 밀집도를 종합해 인기 명소 5곳을 선정합니다.
- **1인칭 스토리텔링 여행 블로그 자동 생성**: 오전 → 점심 → 오후 → 노을 → 저녁의 하루 여행 동선으로 5곳의 명소를 재배치하고, 현장감 있는 도입부·챕터별 여행기·에디터 팁·마무리 에필로그를 매거진 레이아웃으로 렌더링합니다.
- **동선 미니맵 및 외부 지도 연계**: 실제 위도/경도 좌표를 활용한 하루 동선 SVG 맵과 함께 네이버 지도·구글 지도·원문 출처 바로가기를 제공합니다.
- **블로그 아카이브·복사·인쇄 지원**: 생성한 여행기를 로컬 스토리지에 자동 저장하며, 마크다운 복사 및 인쇄/PDF 저장(`@media print` 최적화)을 지원합니다.
- **오프라인·네트워크 제한 대비 폴백**: 네트워크 환경이 제한적이거나 검색 결과가 부족한 경우에도 주요 인기 여행지 큐레이션 데이터를 통해 안정적으로 5곳 여행기를 제공합니다.

---

## 프로젝트 폴더 구조

```text
goodplace/
├── index.html                                # 메인 랜딩 + 여행 블로그 SPA 엔트리
├── css/
│   ├── tokens.css                            # 에디토리얼 디자인 토큰 (컬러, 폰트, 간격)
│   ├── layout.css                            # 헤더, 히어로, 매거진 그리드, 반응형/인쇄 레이아웃
│   └── components.css                        # 검색바, 로딩 스텝, 명소 챕터, 미니맵, 액션바 스타일
├── js/
│   ├── config.js                             # API 설정, 추천 여행지 목록, 필터 규칙
│   ├── webSearchService.js                   # 실시간 웹 검색·인기도 분석·날씨 조회 모듈
│   ├── blogGenerator.js                      # 5대 명소 스토리텔링 블로그 데이터 빌더
│   ├── uiRenderer.js                         # 랜딩·로딩·블로그 본문·미니맵·아카이브 렌더러
│   └── app.js                                # 상태 관리, 이벤트 바인딩, URL 해시 라우팅
├── data/
│   └── curatedFallback.js                    # 네트워크 폴백 및 보강용 인기 여행지 데이터
├── docs/
│   ├── ARCHITECTURE.md                       # 아키텍처 및 웹 검색 파이프라인 명세
│   ├── CONTENT_GUIDELINE.md                  # 1인칭 여행 블로그 작성 톤앤매너 가이드
│   └── API_REFERENCE.md                      # 외부 공개 API 명세 및 CORS/폴백 전략
├── .agents/
│   └── skills/
│       ├── travel-destination-research/      # 여행지 인기 명소 5곳 웹 리서치 스킬
│       │   ├── SKILL.md
│       │   └── references/
│       │       └── search-criteria.md
│       ├── travel-blog-writer/               # 1인칭 감성 여행 블로그 집필 스킬
│       │   ├── SKILL.md
│       │   └── references/
│       │       └── blog-template.md
│       └── travel-web-publisher/             # 정적 웹 블로그 퍼블리싱 및 검증 스킬
│           └── SKILL.md
├── PRD.md                                    # 제품 요구사항 정의서
├── TASKS.md                                  # 개발 체크리스트 및 진행 현황
└── README.md                                 # 프로젝트 안내 문서
```

---

## 실행 방법

별도의 빌드 도구나 패키지 설치가 필요 없습니다.

### 방법 1: 로컬 정적 서버 실행 (권장)
PowerShell에서 프로젝트 폴더로 이동한 뒤 Python 또는 Node 기반 정적 서버를 실행합니다.

```powershell
python -m http.server 8080
```

브라우저에서 `http://localhost:8080` 에 접속합니다.

### 방법 2: 파일 직접 열기
`index.html` 파일을 웹 브라우저(Chrome, Edge, Safari 등)로 직접 열어도 정상 동작합니다.

---

## 워크스페이스 스킬 (`.agents/skills/`)

이 프로젝트는 여행 블로그 기획·리서치·집필·퍼블리싱을 체계화하기 위한 3종의 에이전트 스킬을 포함합니다.

| 스킬명 | 위치 | 역할 |
| :--- | :--- | :--- |
| `travel-destination-research` | `.agents/skills/travel-destination-research/SKILL.md` | 입력된 여행지의 대중 인기 명소 5곳을 웹 검색으로 조사 및 검증 |
| `travel-blog-writer` | `.agents/skills/travel-blog-writer/SKILL.md` | 선별된 5곳을 직접 다녀온 1인칭 여행기 톤으로 구조화 및 집필 |
| `travel-web-publisher` | `.agents/skills/travel-web-publisher/SKILL.md` | 순수 HTML/CSS/JS 웹 블로그에 반영하고 렌더링·접근성 검증 |

---

## 라이선스 및 데이터 출처

- 여행지 설명 및 사진: Wikipedia / Wikimedia Commons (CC BY-SA 라이선스 준수, 각 명소 카드에 원문 링크 표기)
- 지리 좌표: OpenStreetMap Nominatim (ODbL)
- 현지 날씨: Open-Meteo API
