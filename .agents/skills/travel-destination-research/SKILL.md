---
name: travel-destination-research
description: >-
  Use this skill when the user enters a travel destination and needs web-researched,
  widely popular tourist attractions (top 5 places) with verified descriptions,
  coordinates, photos, and source links for the GoodPlace travel blog.
---

# Travel Destination Research Skill

입력된 여행지에서 **일반 대중이 가장 선호하는 대표 명소 5곳**을 웹 검색으로 조사하고 검증하는 절차입니다.

## 수행 단계

1. **여행지 정규화 및 기준 좌표 확인**
   - 입력된 장소명(국내/해외, 도시/섬/지역)의 공식 지명, 국가, 중심 좌표(위도·경도)를 확인합니다.
   - 지역 개요(특색, 대표 분위기, 계절적 매력)를 2~3문장으로 요약합니다.

2. **다중 검색 채널로 후보 명소 수집**
   - 키워드 검색(`"<여행지>" 가볼만한 곳`, `"<여행지>" 대표 관광지 명소`)과 중심 좌표 기반 지리 검색(반경 10km 내 랜드마크)을 병행합니다.
   - 최소 12~20개의 후보 장소를 확보합니다.

3. **비관광 대상 필터링 및 인기도 평가**
   - [명소 선별 기준](./references/search-criteria.md)을 적용해 인물, 행정구역, 사건, 일반 지하철역 등 비관광 대상을 제외합니다.
   - 최근 30일 조회수(Pageviews), 대표 이미지 가용성, 대중 인지도, 여행 경험 다양성을 종합해 상위 5곳을 확정합니다.

4. **구조화 데이터 출력**
   - 확정된 5곳 각각에 대해 `명소명`, `카테고리`, `요약 사실`, `위도/경도`, `이미지 URL`, `출처 URL`, `인기도 지표`를 정리해 `travel-blog-writer` 스킬로 전달합니다.

## 검증 체크리스트
- 5곳이 서로 중복되지 않는 실제 방문 가능한 장소인가?
- 모든 장소의 출처 URL 또는 지도 링크가 유효한가?
- 자연·역사·문화·거리·전망 등 여행 동선의 밸런스가 적절한가?
