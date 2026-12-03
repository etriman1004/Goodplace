# 외부 공개 API 명세 및 폴백 전략 (API Reference)

**GoodPlace**는 서버 프록시나 유료 API 키 없이 브라우저에서 직접 호출 가능한 **CORS 지원 공개 웹 API**를 사용합니다.

---

## 1. 사용 API 목록

### 1) Wikipedia MediaWiki API (한국어 / 영어)
- **엔드포인트**:
  - `https://ko.wikipedia.org/w/api.php`
  - `https://en.wikipedia.org/w/api.php`
- **CORS 설정**: 쿼리 파라미터 `origin=*` 필수 포함
- **주요 용도**:
  - `list=search`: 여행지 관련 명소 키워드 검색
  - `list=geosearch`: 여행지 중심 좌표 반경 10km 내 실제 명소 탐색
  - `prop=extracts|pageimages|coordinates|info`: 명소 요약 설명, 1000px 고해상도 썸네일, 좌표, 원문 URL 조회
  - `prop=pageviews&pvipdays=30`: 최근 30일간 사용자 조회수(대중 인기도 정량 지표) 조회
  - `prop=categories`: 인물·행정구역 등 비관광 문서 필터링

### 2) OpenStreetMap Nominatim Search API
- **엔드포인트**: `https://nominatim.openstreetmap.org/search`
- **주요 파라미터**: `format=json&addressdetails=1&limit=3&accept-language=ko&q=<여행지>`
- **주요 용도**: 국내외 모든 여행지 명칭을 위도·경도·표준 지명·국가 정보로 변환

### 3) Open-Meteo Forecast API
- **엔드포인트**: `https://api.open-meteo.com/v1/forecast`
- **주요 파라미터**: `latitude=<lat>&longitude=<lon>&current_weather=true&timezone=auto`
- **주요 용도**: 여행지 현지의 실시간 기온 및 날씨 상태(맑음, 흐림, 비, 눈 등) 표시

---

## 2. 타임아웃 및 폴백 전략

- 모든 외부 `fetch` 요청은 `AbortController`를 통해 **7~9초 타임아웃**을 적용해 무한 대기를 방지합니다.
- 한국어 Wikipedia 검색 결과가 5곳 미만이면 자동으로 영어 Wikipedia 검색으로 보강합니다.
- 네트워크 차단, 오프라인 상태, 또는 검색 결과가 부족한 경우 `data/curatedFallback.js`의 큐레이션 데이터와 결합하여 **항상 5곳의 완성된 여행 블로그**를 출력합니다.
- 화면 상단 배지에 데이터 출처 상태(`실시간 웹 검색 완료`, `웹 검색 + 추천 보강`, `오프라인 큐레이션`)를 투명하게 표시합니다.
