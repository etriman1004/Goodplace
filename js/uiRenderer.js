/* ==========================================================================
   GoodPlace Editorial UI Renderer
   랜딩 엽서, 실시간 로딩 상태, 1인칭 여행 블로그, 좌표 동선 SVG 맵, 아카이브
   ========================================================================== */

window.GoodPlace = window.GoodPlace || {};

window.GoodPlace.UIRenderer = (function () {
  /**
   * HTML 이스케이프 (XSS 방지)
   */
  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /**
   * 사진 미제공/로딩 실패 시 보여줄 감성 트래블 포스터 SVG 데이터 URI
   */
  function buildScenicPlaceholderSvg(title, subtitle, colors) {
    const c1 = (colors && colors[0]) || "#2A6F6D";
    const c2 = (colors && colors[1]) || "#D95D39";
    const safeTitle = escapeHtml((title || "GoodPlace").slice(0, 24));
    const safeSub = escapeHtml((subtitle || "Travel Journal").slice(0, 32));

    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675">
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${c1}" />
            <stop offset="100%" stop-color="${c2}" />
          </linearGradient>
        </defs>
        <rect width="1200" height="675" fill="url(#sky)" />
        <circle cx="930" cy="175" r="88" fill="rgba(255,248,236,0.22)" />
        <circle cx="930" cy="175" r="54" fill="rgba(255,248,236,0.38)" />
        <path d="M0 490 Q240 350 470 460 T940 430 T1200 470 L1200 675 L0 675 Z" fill="rgba(24,33,40,0.28)" />
        <path d="M0 555 Q310 450 610 535 T1200 505 L1200 675 L0 675 Z" fill="rgba(24,33,40,0.46)" />
        <text x="80" y="545" fill="rgba(255,255,255,0.82)" font-family="sans-serif" font-size="24" letter-spacing="4">${safeSub}</text>
        <text x="80" y="605" fill="#ffffff" font-family="serif" font-size="52" font-weight="700">${safeTitle}</text>
      </svg>
    `.trim();

    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
  }

  /**
   * 카테고리별 팔레트
   */
  function getCategoryPalette(category) {
    const map = {
      "자연·풍경": ["#245F66", "#5D8A78"],
      "역사·유적": ["#6E4B3A", "#B88446"],
      "문화·예술": ["#3D4F6D", "#9B5E6A"],
      "로컬·거리": ["#8D4B3B", "#C98548"],
      "전망·야경": ["#1E2F47", "#D95D39"]
    };
    return map[category] || ["#2A6F6D", "#D95D39"];
  }

  /**
   * 인기 여행지 빠른 선택 칩 렌더링
   */
  function renderQuickPicks(container, destinations) {
    if (!container) return;
    container.innerHTML = destinations
      .map(
        (name) =>
          `<button type="button" class="chip" data-destination="${escapeHtml(name)}">${escapeHtml(name)}</button>`
      )
      .join("");
  }

  /**
   * 추천 여행지 엽서 카드 렌더링
   */
  function renderFeaturedPostcards(container, postcards) {
    if (!container) return;
    container.innerHTML = postcards
      .map((card) => {
        const placeholder = buildScenicPlaceholderSvg(card.name, card.tag, card.palette);
        const wikiThumbKey = card.thumbTitle || card.name;
        return `
          <button type="button" class="postcard" data-destination="${escapeHtml(card.name)}">
            <div class="postcard__media">
              <img
                src="${placeholder}"
                data-wiki-thumb="${escapeHtml(wikiThumbKey)}"
                alt="${escapeHtml(card.name)} 대표 풍경"
                loading="lazy"
              />
              <span class="postcard__tag">${escapeHtml(card.tag)}</span>
            </div>
            <div class="postcard__body">
              <h3 class="postcard__title">${escapeHtml(card.name)}</h3>
              <p class="postcard__summary">${escapeHtml(card.summary)}</p>
              <span class="postcard__cta">인기 명소 5곳 여행기 보기 →</span>
            </div>
          </button>
        `;
      })
      .join("");
  }

  /**
   * 실시간 웹 검색 로딩 단계 업데이트
   */
  function updateLoadingProgress(stepNum, percent, subtitleText, destination) {
    const titleEl = document.getElementById("loadingTitle");
    const subEl = document.getElementById("loadingSubtitle");
    const barEl = document.getElementById("loadingProgressBar");
    const fillEl = document.getElementById("loadingProgressFill");
    const stepItems = document.querySelectorAll("#researchStepsList .research-step");

    if (titleEl && destination) {
      titleEl.textContent = `'${destination}' 인기 명소를 찾고 있어요`;
    }
    if (subEl && subtitleText) {
      subEl.textContent = subtitleText;
    }
    if (barEl) {
      barEl.setAttribute("aria-valuenow", String(percent));
    }
    if (fillEl) {
      fillEl.style.width = `${Math.min(100, Math.max(8, percent))}%`;
    }

    stepItems.forEach((item) => {
      const idx = Number(item.getAttribute("data-step"));
      item.classList.remove("is-active", "is-done");
      if (idx < stepNum) {
        item.classList.add("is-done");
      } else if (idx === stepNum) {
        item.classList.add("is-active");
      }
    });
  }

  /**
   * 5곳 실제 좌표를 활용한 하루 동선 SVG 미니맵 생성
   */
  function buildRouteMapSvg(chapters) {
    const validPoints = chapters.filter(
      (c) => Number.isFinite(c.lat) && Number.isFinite(c.lon)
    );

    const width = 420;
    const height = 235;
    const padX = 62;
    const padY = 42;

    let points;
    if (validPoints.length >= 2) {
      const lats = validPoints.map((p) => p.lat);
      const lons = validPoints.map((p) => p.lon);
      const minLat = Math.min(...lats);
      const maxLat = Math.max(...lats);
      const minLon = Math.min(...lons);
      const maxLon = Math.max(...lons);
      const spanLat = Math.max(0.008, maxLat - minLat);
      const spanLon = Math.max(0.008, maxLon - minLon);

      points = chapters.map((c, idx) => {
        if (Number.isFinite(c.lat) && Number.isFinite(c.lon)) {
          const x = padX + ((c.lon - minLon) / spanLon) * (width - padX * 2);
          const y = height - padY - ((c.lat - minLat) / spanLat) * (height - padY * 2);
          return { x, y, stop: c.stopNumber, name: c.name };
        }
        return {
          x: padX + (idx / 4) * (width - padX * 2),
          y: padY + (idx % 2 === 0 ? 35 : 105),
          stop: c.stopNumber,
          name: c.name
        };
      });
    } else {
      // 좌표 정보가 부족할 때 아름다운 S자 동선 배치
      const fallbackCoords = [
        [58, 162],
        [124, 72],
        [188, 148],
        [254, 68],
        [312, 138]
      ];
      points = chapters.map((c, idx) => ({
        x: fallbackCoords[idx][0],
        y: fallbackCoords[idx][1],
        stop: c.stopNumber,
        name: c.name
      }));
    }

    const polylinePoints = points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");

    const markersSvg = points
      .map((p) => {
        const shortName = p.name.length > 10 ? `${p.name.slice(0, 9)}…` : p.name;
        const labelY = p.y > 175 ? p.y - 19 : p.y + 26;
        return `
          <g>
            <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="13.5" fill="#D95D39" stroke="#ffffff" stroke-width="2.5" />
            <text x="${p.x.toFixed(1)}" y="${(p.y + 4).toFixed(1)}" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="700">${p.stop}</text>
            <text x="${p.x.toFixed(1)}" y="${labelY.toFixed(1)}" text-anchor="middle" fill="#1A2228" stroke="#ffffff" stroke-width="4" paint-order="stroke" font-size="11" font-weight="700">${escapeHtml(shortName)}</text>
          </g>
        `;
      })
      .join("");

    return `
      <svg class="route-map-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="인기 명소 5곳 하루 여행 동선 지도">
        <defs>
          <pattern id="mapGrid" width="30" height="30" patternUnits="userSpaceOnUse">
            <path d="M 30 0 L 0 0 0 30" fill="none" stroke="rgba(42,111,109,0.09)" stroke-width="1" />
          </pattern>
        </defs>
        <rect width="${width}" height="${height}" rx="10" fill="url(#mapGrid)" />
        <polyline
          points="${polylinePoints}"
          fill="none"
          stroke="#2A6F6D"
          stroke-width="2.6"
          stroke-dasharray="6 5"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        ${markersSvg}
      </svg>
    `;
  }

  /**
   * 30일 조회수 포맷
   */
  function formatPageviews(views) {
    if (!views || views <= 0) return "";
    if (views >= 10000) {
      return `최근 30일 관심 조회 약 ${(views / 10000).toFixed(1)}만회`;
    }
    return `최근 30일 관심 조회 약 ${views.toLocaleString("ko-KR")}회`;
  }

  /**
   * 완성된 1인칭 여행 블로그 전체 렌더링
   */
  function renderBlogPost(container, post, state) {
    if (!container || !post) return;

    const coverPlaceholder = buildScenicPlaceholderSvg(
      post.destination,
      post.country || "GOODPLACE TRAVEL JOURNAL",
      ["#1E3D4B", "#C85A38"]
    );
    const coverSrc = post.coverImage || coverPlaceholder;

    const modeBadgeHtml =
      post.searchMode === "live"
        ? `<span class="status-badge status-badge--live">🌐 실시간 웹 검색 완료 · 인기 명소 5곳</span>`
        : post.searchMode === "hybrid"
          ? `<span class="status-badge status-badge--hybrid">🌐 웹 검색 + 인기 큐레이션 보강 · 5곳</span>`
          : `<span class="status-badge status-badge--hybrid">📚 인기 여행지 큐레이션 모드 · 5곳</span>`;

    const weatherBadgeHtml = post.weather
      ? `<span class="status-badge status-badge--weather">${escapeHtml(post.weather.icon)} 현지 ${post.weather.temperature}°C · ${escapeHtml(post.weather.label)}</span>`
      : "";

    const itineraryItemsHtml = post.chapters
      .map(
        (c) => `
          <li class="itinerary-item">
            <a href="#${c.anchorId}">
              <span class="itinerary-item__num">${c.stopNumber}</span>
              <span class="itinerary-item__info">
                <span class="itinerary-item__time">${escapeHtml(c.shortTime)}</span>
                <span class="itinerary-item__name">${escapeHtml(c.name)}</span>
              </span>
              <span class="itinerary-item__cat">${escapeHtml(c.category)}</span>
            </a>
          </li>
        `
      )
      .join("");

    const chaptersHtml = post.chapters
      .map((c) => {
        const fallbackImg = buildScenicPlaceholderSvg(
          c.name,
          `${post.destination} · ${c.category}`,
          getCategoryPalette(c.category)
        );
        const imgSrc = c.imageUrl || fallbackImg;
        const viewsNote = formatPageviews(c.pageviews30d);
        const coordText =
          Number.isFinite(c.lat) && Number.isFinite(c.lon)
            ? `좌표 ${c.lat.toFixed(4)}, ${c.lon.toFixed(4)}`
            : `${post.destination} 대표 명소`;

        return `
          <section class="spot-chapter" id="${c.anchorId}" aria-labelledby="heading-${c.anchorId}">
            <header class="spot-chapter__header">
              <div class="spot-chapter__eyebrow-row">
                <span class="spot-slot-badge">STOP 0${c.stopNumber} · ${escapeHtml(c.timeLabel)}</span>
                <div class="spot-tags">
                  <span class="spot-pill spot-pill--rank">🔥 대중 인기 TOP ${c.popularityRank}</span>
                  <span class="spot-pill spot-pill--cat">${escapeHtml(c.category)}</span>
                </div>
              </div>
              <h3 class="spot-chapter__title" id="heading-${c.anchorId}">${escapeHtml(c.name)}</h3>
              <p class="spot-chapter__lead">${escapeHtml(c.lead)}</p>
            </header>

            <figure class="spot-figure">
              <img
                class="spot-figure__img"
                src="${escapeHtml(imgSrc)}"
                alt="${escapeHtml(post.destination)} ${escapeHtml(c.name)} 풍경"
                loading="lazy"
                data-fallback-src="${escapeHtml(fallbackImg)}"
              />
              <figcaption class="spot-figure__caption">
                <span>📷 ${escapeHtml(post.destination)} · ${escapeHtml(c.name)}</span>
                <span>${escapeHtml(coordText)}</span>
              </figcaption>
            </figure>

            <div class="spot-chapter__body">
              <div class="spot-story">
                ${c.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("")}
              </div>

              <blockquote class="spot-quote">${escapeHtml(c.quote)}</blockquote>

              <div class="field-note">
                <h4 class="field-note__title">📝 에디터의 현장 여행 노트</h4>
                <div class="field-note__grid">
                  <div class="field-note__item">
                    <strong>추천 방문 시간</strong>
                    <span>${escapeHtml(c.fieldNote.recommendedTime)}</span>
                  </div>
                  <div class="field-note__item">
                    <strong>권장 체류 시간</strong>
                    <span>${escapeHtml(c.fieldNote.duration)}</span>
                  </div>
                  <div class="field-note__item">
                    <strong>인생샷 촬영 팁</strong>
                    <span>${escapeHtml(c.fieldNote.photoTip)}</span>
                  </div>
                </div>
              </div>

              <div class="spot-links">
                <div class="spot-links__group">
                  ${
                    c.sourceUrl
                      ? `<a class="link-pill" href="${escapeHtml(c.sourceUrl)}" target="_blank" rel="noopener noreferrer">📖 웹 출처 보기</a>`
                      : ""
                  }
                  <a class="link-pill" href="${escapeHtml(c.naverMapUrl)}" target="_blank" rel="noopener noreferrer">🗺️ 네이버 지도</a>
                  <a class="link-pill" href="${escapeHtml(c.googleMapUrl)}" target="_blank" rel="noopener noreferrer">📍 구글 지도</a>
                </div>
                ${viewsNote ? `<span class="popularity-note">${escapeHtml(viewsNote)}</span>` : ""}
              </div>
            </div>
          </section>
        `;
      })
      .join("");

    const isLiked = state && state.isLiked;
    const likeCount = (state && state.likeCount) || 0;

    container.innerHTML = `
      <header class="blog-cover">
        <img
          class="blog-cover__img"
          src="${escapeHtml(coverSrc)}"
          alt="${escapeHtml(post.destination)} 여행 대표 커버"
          data-fallback-src="${escapeHtml(coverPlaceholder)}"
        />
        <div class="blog-cover__scrim" aria-hidden="true"></div>

        <div class="container blog-cover__top-bar">
          <button type="button" class="glass-pill glass-pill--btn" id="backToLandingBtn">
            ← 다른 여행지 검색
          </button>
          <span class="glass-pill">📍 ${escapeHtml(post.destination)}${post.country ? ` · ${escapeHtml(post.country)}` : ""}</span>
        </div>

        <div class="container blog-cover__bottom">
          <div class="blog-cover__badges">
            ${modeBadgeHtml}
            ${weatherBadgeHtml}
          </div>
          <h1 class="blog-cover__title">${escapeHtml(post.title)}</h1>
          <p class="blog-cover__subtitle">${escapeHtml(post.subtitle)}</p>
          <div class="blog-meta">
            <span class="blog-meta__author">
              <span class="blog-meta__avatar" aria-hidden="true">GP</span>
              ${escapeHtml(post.author)}
            </span>
            <span>·</span>
            <span>${escapeHtml(post.dateLabel)}</span>
            <span>·</span>
            <span>${escapeHtml(post.readingTime)}</span>
          </div>
        </div>
      </header>

      <div class="article-container blog-body">
        <section class="prologue-box" aria-label="여행을 시작하며">
          <span class="prologue-box__label">PROLOGUE · 여행을 시작하며</span>
          ${post.prologue.map((p) => `<p class="prologue-box__text">${escapeHtml(p)}</p>`).join("")}
        </section>

        <section class="itinerary-panel" aria-label="오늘의 5곳 여행 동선">
          <div class="itinerary-panel__header">
            <div>
              <span class="section-eyebrow">ONE-DAY ITINERARY</span>
              <h2 class="itinerary-panel__title">한눈에 보는 ${escapeHtml(post.destination)} 인기 명소 5곳</h2>
            </div>
            <span class="popularity-note">명소를 클릭하면 해당 챕터로 이동합니다</span>
          </div>
          <div class="itinerary-grid">
            <ol class="itinerary-list">${itineraryItemsHtml}</ol>
            <div class="route-map-card">
              <div class="route-map-card__label">🧭 추천 하루 동선 스케치 (1 → 5)</div>
              ${buildRouteMapSvg(post.chapters)}
              <div class="route-map-card__caption">실제 지리 좌표를 기반으로 시각화한 5곳 동선</div>
            </div>
          </div>
        </section>

        <div class="chapters-stack">
          ${chaptersHtml}
        </div>

        <section class="epilogue-card" aria-label="여행을 마치며">
          <span class="section-eyebrow">EPILOGUE · 여행의 여운</span>
          <h2 class="epilogue-card__title">${escapeHtml(post.destination)}에서의 하루를 마치며</h2>
          <p class="epilogue-card__text">${escapeHtml(post.epilogue)}</p>

          <div class="blog-actions no-print">
            <button type="button" class="action-btn ${isLiked ? "is-active" : ""}" id="likePostBtn">
              <span aria-hidden="true">${isLiked ? "❤️" : "🤍"}</span>
              <span>공감해요 <strong id="likeCountText">${likeCount}</strong></span>
            </button>
            <button type="button" class="action-btn" id="copyMarkdownBtn">
              <span aria-hidden="true">📋</span>
              <span>블로그 글(MD) 복사</span>
            </button>
            <button type="button" class="action-btn" id="printBlogBtn">
              <span aria-hidden="true">🖨️</span>
              <span>인쇄 / PDF 저장</span>
            </button>
            <button type="button" class="action-btn" id="openArchiveFromPostBtn">
              <span aria-hidden="true">🗂️</span>
              <span>내 여행 서재 보기</span>
            </button>
          </div>
        </section>
      </div>
    `;

    // 이미지 로딩 실패 시 SVG 플레이스홀더로 안전 교체
    container.querySelectorAll("img[data-fallback-src]").forEach((img) => {
      img.addEventListener(
        "error",
        function () {
          const fb = img.getAttribute("data-fallback-src");
          if (fb && img.src !== fb) {
            img.src = fb;
          }
        },
        { once: true }
      );
    });
  }

  /**
   * 내 여행 서재(아카이브) 목록 렌더링
   */
  function renderArchiveList(container, badgeEl, archiveItems) {
    if (badgeEl) {
      badgeEl.textContent = String(archiveItems.length);
    }
    if (!container) return;

    if (!archiveItems || archiveItems.length === 0) {
      container.innerHTML = `
        <div class="archive-empty">
          아직 저장된 여행 블로그가 없습니다.<br />
          가고 싶은 여행지를 검색해 첫 여행기를 만들어 보세요!
        </div>
      `;
      return;
    }

    container.innerHTML = archiveItems
      .map(
        (item) => `
          <div class="archive-item">
            <button type="button" class="archive-item__main" data-open-id="${escapeHtml(item.id)}">
              <span class="archive-item__place">📍 ${escapeHtml(item.destination)}</span>
              <span class="archive-item__meta">${escapeHtml(item.dateLabel)} · 인기 명소 5곳</span>
            </button>
            <button
              type="button"
              class="archive-item__del"
              data-delete-id="${escapeHtml(item.id)}"
              aria-label="${escapeHtml(item.destination)} 기록 삭제"
              title="삭제"
            >
              🗑️
            </button>
          </div>
        `
      )
      .join("");
  }

  return {
    renderQuickPicks,
    renderFeaturedPostcards,
    updateLoadingProgress,
    renderBlogPost,
    renderArchiveList
  };
})();
