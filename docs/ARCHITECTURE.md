# 시스템 아키텍처 (Architecture)

## 1. 설계 철학

**GoodPlace**는 **Zero-Backend, Zero-Build** 원칙을 따릅니다.  
HTML/CSS/JS 정적 파일만으로 구동되며, ES 모듈의 `file://` CORS 제약을 피하기 위해 전역 네임스페이스(`window.GoodPlace`) 기반의 계층형 모듈 구조를 채택했습니다.

```mermaid
flowchart TD
    U["사용자 (여행지 입력)"] --> APP["js/app.js\n상태 관리 및 오케스트레이션"]
    APP --> WS["js/webSearchService.js\n실시간 웹 검색 엔진"]
    WS --> NOM["OpenStreetMap Nominatim\n좌표·지역명 해석"]
    WS --> WIKI["Wikipedia MediaWiki API\n키워드검색 + 지리검색 + Pageviews"]
    WS --> METEO["Open-Meteo API\n현지 실시간 날씨"]
    WS --> FB["data/curatedFallback.js\n오프라인/부족 결과 보강"]
    WS --> BG["js/blogGenerator.js\n1인칭 5대 명소 블로그 생성기"]
    BG --> UI["js/uiRenderer.js\n에디토리얼 DOM 및 미니맵 렌더링"]
    UI --> DOM["브라우저 화면 (여행 블로그 출력)"]
```

---

## 2. 모듈별 책임

| 파일 | 역할 | 주요 출력 |
| :--- | :--- | :--- |
| `js/config.js` | API URL, 추천 여행지 칩, 관광지 필터 키워드 및 제외 규칙 정의 | `GoodPlace.Config` |
| `data/curatedFallback.js` | 주요 국내·해외 여행지별 대표 명소 5선 및 오프라인 폴백 데이터 | `GoodPlace.FallbackData` |
| `js/webSearchService.js` | 다중 공개 웹 API 병렬 호출, 후보 필터링, 30일 조회수 기반 인기도 랭킹, 상위 5곳 추출 | `GoodPlace.WebSearch` |
| `js/blogGenerator.js` | 추출된 5곳의 명소를 시간대별 하루 코스 및 1인칭 여행 에세이로 변환 | `GoodPlace.BlogGenerator` |
| `js/uiRenderer.js` | 랜딩 히어로, 4단계 로딩 상태, 매거진 블로그, 좌표 기반 SVG 동선 맵, 아카이브 렌더링 | `GoodPlace.UIRenderer` |
| `js/app.js` | 폼 이벤트, URL 해시(`#place=제주도`) 동기화, 북마크/좋아요/복사/인쇄 제어 | `GoodPlace.App` |

---

## 3. 실시간 웹 검색 및 인기도 선별 알고리즘

1. **여행지 정규화 및 좌표 조회**
   - 입력 문자열(예: `"경주"`, `"제주도"`, `"파리"`)을 정리하고 Nominatim과 한국어 Wikipedia 대표 문서를 병렬 조회하여 위도(`lat`), 경도(`lon`), 국가/지역명, 개요 요약을 확보합니다.
2. **명소 후보 수집 (다중 채널 검색)**
   - **채널 A (키워드 웹 검색)**: `"<여행지> 관광지 OR 명소 OR 해변 OR 공원 OR 사찰 OR 박물관"` 등 복수 쿼리로 Wikipedia 문서 후보를 수집합니다.
   - **채널 B (지리 검색 / Geosearch)**: 여행지 중심 좌표 반경 10km 이내의 실제 장소 문서를 수집합니다.
   - **채널 C (영어 Wikipedia 보강)**: 해외 소도시 등 한국어 검색 후보가 5곳 미만일 때 영어 Wikipedia에서 추가 수집합니다.
3. **비관광 문서 필터링**
   - 인물, 스포츠 구단, 정치/선거, 행정구역 목록, 연도, 교통 노선(단순 역/도로) 등 여행 명소가 아닌 문서를 제목·카테고리·본문 패턴으로 제외합니다.
4. **대중 인기도 스코어링**
   - 각 후보 문서의 최근 30일 Wikipedia 페이지뷰(`prop=pageviews`), 고해상도 썸네일 존재 여부(`prop=pageimages`), 관광 키워드 적합도, 설명 충실도를 합산해 점수를 산출합니다.
5. **상위 5곳 확정 및 코스 정렬**
   - 중복 지역/유사 명칭을 제거한 뒤 최상위 5곳을 선정하고, 장소 유형(자연·역사·문화·시장·전망/야경)에 맞춰 오전~저녁 시간대로 자연스럽게 배치합니다.
