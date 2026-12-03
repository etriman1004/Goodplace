---
name: travel-web-publisher
description: >-
  Use this skill when updating, publishing, or verifying the GoodPlace pure
  HTML/CSS/JS travel blog web pages, fallback datasets, and browser rendering quality.
---

# Travel Web Publisher Skill

순수 **HTML, CSS, JavaScript**로 구성된 GoodPlace 여행 블로그의 화면을 구성·갱신하고 실제 브라우저 환경에서 검증하는 절차입니다.

## 수행 단계

1. **정적 파일 호환성 유지**
   - 프레임워크나 빌드 단계를 추가하지 않고 `index.html`, `css/*.css`, `js/*.js`, `data/*.js` 구조를 유지합니다.
   - `file://` 직접 열기와 `http://localhost` 정적 서버 모두에서 동작하도록 스크립트 로딩 순서와 폴백 경로를 보장합니다.

2. **시각적 완성도 및 이미지 폴백 검증**
   - 모든 명소 사진에는 `loading="lazy"`와 `onerror` SVG 폴백 핸들러를 적용해 깨진 이미지가 노출되지 않도록 합니다.
   - 데스크톱(1280px 이상)과 모바일(375px) 뷰포트에서 검색창, 5곳 동선 바, 명소 챕터 카드, 인쇄 뷰를 점검합니다.

3. **브라우저 실동작 검증**
   - 로컬 정적 서버(`python -m http.server 8080`)를 구동해 브라우저에서 직접 렌더링과 실제 여행지 검색(국내 1곳 이상, 해외 1곳 이상)을 테스트합니다.
   - 브라우저 콘솔 에러(0건), 네트워크 폴백 동작, 마크다운 복사 및 아카이브 저장 기능을 확인합니다.

4. **문서 동기화 및 Git 반영**
   - 주요 변경 사항을 `README.md`와 `TASKS.md`에 반영하고 워크스페이스 Git 규칙에 따라 커밋·푸시합니다.
