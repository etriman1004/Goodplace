/* ==========================================================================
   GoodPlace Real-Time Client-Side Web Search Engine
   OpenStreetMap Nominatim + Korean/English Wikipedia API (Category, Search,
   Geosearch, Pageviews, Pageimages) + Open-Meteo Live Weather
   ========================================================================== */

window.GoodPlace = window.GoodPlace || {};

window.GoodPlace.WebSearch = (function () {
  const Config = window.GoodPlace.Config;

  /**
   * AbortController 기반 타임아웃 JSON Fetch 헬퍼
   */
  async function fetchJson(url, timeoutMs) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs || Config.API.TIMEOUT_MS);
    try {
      const response = await fetch(url, {
        signal: controller.signal,
        headers: { Accept: "application/json" }
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      return await response.json();
    } finally {
      clearTimeout(timer);
    }
  }

  /**
   * MediaWiki API 호출 헬퍼 (origin=* CORS 지원)
   */
  function wikiUrl(baseUrl, params) {
    const query = new URLSearchParams(
      Object.assign({ origin: "*", format: "json", formatversion: "2" }, params)
    );
    return `${baseUrl}?${query.toString()}`;
  }

  /**
   * 여행지 명칭 정리 (예: "제주도 여행" -> "제주도")
   */
  function normalizeDestination(rawInput) {
    return String(rawInput || "")
      .trim()
      .replace(/\s+(여행|관광|가볼만한\s*곳|명소|코스|투어|추천)$/i, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  /**
   * 1) OpenStreetMap Nominatim 지오코딩
   */
  async function geocodeDestination(query) {
    try {
      const url = `${Config.API.NOMINATIM}?format=json&addressdetails=1&limit=3&accept-language=ko&q=${encodeURIComponent(query)}`;
      const results = await fetchJson(url, 6500);
      if (!Array.isArray(results) || results.length === 0) return null;

      const best = results[0];
      const addr = best.address || {};
      return {
        lat: parseFloat(best.lat),
        lon: parseFloat(best.lon),
        displayName: best.display_name || query,
        country: addr.country || "",
        region: addr.state || addr.province || addr.city || ""
      };
    } catch (_) {
      return null;
    }
  }

  /**
   * 2) Open-Meteo 현지 실시간 날씨 조회
   */
  async function fetchLiveWeather(lat, lon) {
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
    try {
      const url = `${Config.API.OPEN_METEO}?latitude=${lat.toFixed(4)}&longitude=${lon.toFixed(4)}&current_weather=true&timezone=auto`;
      const data = await fetchJson(url, 5500);
      const cw = data && data.current_weather;
      if (!cw) return null;
      const mapped = Config.WEATHER_CODE_MAP[cw.weathercode] || { icon: "🌤️", label: "쾌적함" };
      return {
        temperature: Math.round(cw.temperature),
        windspeed: Math.round(cw.windspeed),
        icon: mapped.icon,
        label: mapped.label
      };
    } catch (_) {
      return null;
    }
  }

  /**
   * 3) Wikipedia 대표 문서(여행지 개요 + 커버 사진 + 좌표) 조회
   */
  async function fetchDestinationOverview(dest) {
    try {
      const searchUrl = wikiUrl(Config.API.KO_WIKI, {
        action: "query",
        list: "search",
        srsearch: dest,
        srlimit: 3
      });
      const searchData = await fetchJson(searchUrl);
      const hits = (searchData.query && searchData.query.search) || [];
      if (hits.length === 0) return null;

      const topTitle = hits[0].title;
      const detailUrl = wikiUrl(Config.API.KO_WIKI, {
        action: "query",
        titles: topTitle,
        prop: "extracts|pageimages|coordinates|info",
        exintro: 1,
        explaintext: 1,
        exsentences: 3,
        piprop: "thumbnail",
        pithumbsize: 1400,
        inprop: "url",
        redirects: 1
      });
      const detailData = await fetchJson(detailUrl);
      const page = detailData.query && detailData.query.pages && detailData.query.pages[0];
      if (!page || page.missing) return null;

      const coord = page.coordinates && page.coordinates[0];
      return {
        title: page.title,
        extract: cleanWikiText(page.extract || ""),
        coverImage: page.thumbnail ? page.thumbnail.source : "",
        lat: coord ? coord.lat : null,
        lon: coord ? coord.lon : null,
        sourceUrl: page.fullurl || ""
      };
    } catch (_) {
      return null;
    }
  }

  /**
   * 4) 관광지 전용 Wikipedia 분류(Category) 탐색 + 멤버 수집
   */
  async function searchTouristCategoryMembers(dest) {
    const candidateCategories = new Set();
    const cleanKey = dest.replace(/(특별시|광역시|특별자치시|특별자치도|시|군|도)$/, "");

    // 사전 힌트 반영
    const hints = Config.CATEGORY_HINTS[dest] || Config.CATEGORY_HINTS[cleanKey] || [];
    hints.forEach((c) => candidateCategories.add(c));

    // 동적 분류 검색 (ns=14)
    try {
      const catSearchUrl = wikiUrl(Config.API.KO_WIKI, {
        action: "query",
        list: "search",
        srnamespace: 14,
        srsearch: `${cleanKey} 관광지`,
        srlimit: 4
      });
      const catRes = await fetchJson(catSearchUrl);
      const items = (catRes.query && catRes.query.search) || [];
      items.forEach((item) => {
        if (item.title && item.title.includes("관광")) {
          candidateCategories.add(item.title);
        }
      });
    } catch (_) {
      // ignore
    }

    const categoriesToFetch = Array.from(candidateCategories).slice(0, 2);
    if (categoriesToFetch.length === 0) return [];

    const memberResponses = await Promise.all(
      categoriesToFetch.map(async (cmtitle) => {
        try {
          const url = wikiUrl(Config.API.KO_WIKI, {
            action: "query",
            list: "categorymembers",
            cmtitle,
            cmtype: "page",
            cmlimit: 50
          });
          const data = await fetchJson(url);
          return (data.query && data.query.categorymembers) || [];
        } catch (_) {
          return [];
        }
      })
    );

    const titles = [];
    memberResponses.forEach((list) => {
      list.forEach((item) => {
        if (item.title) {
          titles.push({ title: item.title, source: "category", lang: "ko" });
        }
      });
    });
    return titles;
  }

  /**
   * 5) 한국어 Wikipedia 다중 키워드 검색 + 지리 검색(Geosearch)
   */
  async function searchKoWikiAttractions(dest, lat, lon) {
    const queries = [
      `${dest} 관광지 OR 명소 OR 유적지 OR 해수욕장 OR 공원`,
      `${dest} 사찰 OR 궁궐 OR 전망대 OR 박물관 OR 마을 OR 시장 OR 타워`
    ];

    const tasks = queries.map(async (srsearch) => {
      try {
        const url = wikiUrl(Config.API.KO_WIKI, {
          action: "query",
          list: "search",
          srsearch,
          srlimit: 18
        });
        const data = await fetchJson(url);
        return ((data.query && data.query.search) || []).map((item) => ({
          title: item.title,
          source: "search",
          lang: "ko"
        }));
      } catch (_) {
        return [];
      }
    });

    if (Number.isFinite(lat) && Number.isFinite(lon)) {
      tasks.push(
        (async () => {
          try {
            const url = wikiUrl(Config.API.KO_WIKI, {
              action: "query",
              list: "geosearch",
              gscoord: `${lat}|${lon}`,
              gsradius: 10000,
              gslimit: 25
            });
            const data = await fetchJson(url);
            return ((data.query && data.query.geosearch) || []).map((item) => ({
              title: item.title,
              source: "geosearch",
              lang: "ko"
            }));
          } catch (_) {
            return [];
          }
        })()
      );
    }

    const nested = await Promise.all(tasks);
    return nested.flat();
  }

  /**
   * 6) 해외 소도시 등 한국어 후보가 적을 때 영어 Wikipedia 보강 검색
   */
  async function searchEnWikiAttractions(dest, lat, lon) {
    const tasks = [
      (async () => {
        try {
          const url = wikiUrl(Config.API.EN_WIKI, {
            action: "query",
            list: "search",
            srsearch: `${dest} landmark OR museum OR park OR palace OR temple OR beach OR tower`,
            srlimit: 14
          });
          const data = await fetchJson(url);
          return ((data.query && data.query.search) || []).map((item) => ({
            title: item.title,
            source: "search",
            lang: "en"
          }));
        } catch (_) {
          return [];
        }
      })()
    ];

    if (Number.isFinite(lat) && Number.isFinite(lon)) {
      tasks.push(
        (async () => {
          try {
            const url = wikiUrl(Config.API.EN_WIKI, {
              action: "query",
              list: "geosearch",
              gscoord: `${lat}|${lon}`,
              gsradius: 10000,
              gslimit: 18
            });
            const data = await fetchJson(url);
            return ((data.query && data.query.geosearch) || []).map((item) => ({
              title: item.title,
              source: "geosearch",
              lang: "en"
            }));
          } catch (_) {
            return [];
          }
        })()
      );
    }

    const nested = await Promise.all(tasks);
    return nested.flat();
  }

  /**
   * 후보 제목 사전 필터링
   */
  function isExcludedTitle(title, dest, overviewTitle) {
    if (!title) return true;
    const normalizedTitle = title.replace(/\s+/g, "").toLowerCase();
    const normalizedDest = dest.replace(/\s+/g, "").toLowerCase();
    const normalizedOverview = (overviewTitle || "").replace(/\s+/g, "").toLowerCase();

    // 여행지 자체 문서 제외
    if (normalizedTitle === normalizedDest || normalizedTitle === normalizedOverview) {
      return true;
    }
    if (
      normalizedTitle === `${normalizedDest}시` ||
      normalizedTitle === `${normalizedDest}군` ||
      normalizedTitle === `${normalizedDest}도` ||
      normalizedTitle === `${normalizedDest}특별시` ||
      normalizedTitle === `${normalizedDest}광역시` ||
      normalizedTitle === `${normalizedDest}특별자치도`
    ) {
      return true;
    }

    // 비관광 패턴 제외
    return Config.EXCLUDE_TITLE_PATTERNS.some((regex) => regex.test(title));
  }

  /**
   * 7) 후보 상세 정보(요약·사진·좌표·카테고리) + 최근 30일 조회수(Pageviews) 병렬 보강
   */
  async function enrichCandidates(candidates, lang) {
    if (candidates.length === 0) return [];
    const baseUrl = lang === "en" ? Config.API.EN_WIKI : Config.API.KO_WIKI;

    // MediaWiki API truncation 방지를 위해 10건씩 청크 분할
    const chunks = [];
    for (let i = 0; i < candidates.length; i += 10) {
      chunks.push(candidates.slice(i, i + 10));
    }

    const enrichedAll = await Promise.all(
      chunks.map(async (chunk) => {
        const titlesParam = chunk.map((c) => c.title).join("|");
        const metaMap = new Map(chunk.map((c) => [c.title, c]));

        const [detailRes, viewsRes] = await Promise.all([
          fetchJson(
            wikiUrl(baseUrl, {
              action: "query",
              titles: titlesParam,
              prop: "extracts|pageimages|coordinates|info|categories",
              exintro: 1,
              explaintext: 1,
              exsentences: 4,
              exlimit: 12,
              piprop: "thumbnail",
              pithumbsize: 1000,
              inprop: "url",
              colimit: "max",
              cllimit: 200,
              redirects: 1
            })
          ).catch(() => null),
          fetchJson(
            wikiUrl(baseUrl, {
              action: "query",
              titles: titlesParam,
              prop: "pageviews",
              pvipdays: 30,
              redirects: 1
            })
          ).catch(() => null)
        ]);

        const viewsByTitle = new Map();
        const vPages = (viewsRes && viewsRes.query && viewsRes.query.pages) || [];
        vPages.forEach((p) => {
          if (p.pageviews && typeof p.pageviews === "object") {
            const sum = Object.values(p.pageviews).reduce(
              (acc, val) => acc + (typeof val === "number" ? val : 0),
              0
            );
            viewsByTitle.set(p.title, sum);
          }
        });

        const dPages = (detailRes && detailRes.query && detailRes.query.pages) || [];
        return dPages
          .filter((p) => !p.missing && p.title)
          .map((p) => {
            const orig = metaMap.get(p.title) || { source: "search", lang };
            const categories = (p.categories || []).map((c) => c.title || "");
            const coord = p.coordinates && p.coordinates[0];
            return {
              name: p.title.replace(/\s*\([^)]*\)\s*$/, "").trim(),
              rawTitle: p.title,
              extract: cleanWikiText(p.extract || ""),
              imageUrl: p.thumbnail && isScenicPhotoUrl(p.thumbnail.source) ? p.thumbnail.source : "",
              lat: coord ? coord.lat : null,
              lon: coord ? coord.lon : null,
              sourceUrl: p.fullurl || "",
              categories,
              pageviews30d: viewsByTitle.get(p.title) || 0,
              sourceChannel: orig.source,
              lang
            };
          });
      })
    );

    return enrichedAll.flat();
  }

  /**
   * 텍스트 정리 (위키 각주, 과도한 공백 제거)
   */
  function cleanWikiText(text) {
    return String(text || "")
      .replace(/\[\d+\]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  /**
   * 이미지 URL이 실제 여행 풍경 사진인지 검사 (국기, 문장, 시청사, 지도 SVG 등 제외)
   */
  function isScenicPhotoUrl(url) {
    if (!url) return false;
    const lower = url.toLowerCase();
    if (/\.svg(\.png)?(\?|$)/.test(lower)) return false;
    if (/(flag_of|emblem|seal_of|coat_of_arms|locator_map|_map\.|city_hall|logo|icon|symbol|commons-logo)/.test(lower)) {
      return false;
    }
    return true;
  }

  /**
   * 명소 카테고리 분류 (명소 제목 우선 판단 -> 본문/카테고리 보조 판단)
   */
  function classifySpotCategory(spot) {
    const title = (spot.name || "").toLowerCase();
    const haystack = `${title} ${spot.extract || ""} ${(spot.categories || []).join(" ")}`.toLowerCase();

    // 1단계: 명소 이름 자체에 명확한 성격이 드러난 경우 최우선 분류
    if (/(타워|전망대|케이블카|스카이|대교|다리|야경|월지|tower|bridge|observatory)/.test(title)) {
      return "전망·야경";
    }
    if (/(커피거리|거리|시장|마을|골목|한옥마을|항구|포구|마켓|market|village|street)/.test(title)) {
      return "로컬·거리";
    }
    if (/(박물관|미술관|기념관|전시관|아트|극장|museum|gallery)/.test(title)) {
      return "문화·예술";
    }
    if (/(해수욕장|해변|바다|산$|오름|섬$|폭포|계곡|호수|동굴|국립공원|수목원|휴양림|정원|숲|부채길|공원|beach|island|mountain|forest|garden|park)/.test(title)) {
      return "자연·풍경";
    }
    if (/(사찰|궁$|궁궐|성당|신사|왕릉|고분|성곽|서원|첨성대|암자|불국사|석굴암|오죽헌|경포대|대릉원|용궁사|기요미즈데라|금각사|선교장|temple|palace|shrine|cathedral|castle)/.test(title)) {
      return "역사·유적";
    }

    // 2단계: 본문 및 카테고리 기반 보조 분류 ('절' 단독 매칭 금지: 절벽/계절 오분류 방지)
    if (/(사찰|고찰|불교|궁궐|왕릉|고분|문화유산|유적지|성당|신사|성곽|서원|국보|보물|temple|palace|shrine|cathedral|castle|ruin)/.test(haystack)) {
      return "역사·유적";
    }
    if (/(해수욕장|해변|국립공원|수목원|휴양림|폭포|동굴|호수|오름|해안도로|산책로|beach|island|mountain|waterfall|lake)/.test(haystack)) {
      return "자연·풍경";
    }
    if (/(박물관|미술관|기념관|전시관|갤러리|museum|gallery)/.test(haystack)) {
      return "문화·예술";
    }
    if (/(전통시장|야시장|카페거리|문화마을|한옥마을|골목|market|village|district)/.test(haystack)) {
      return "로컬·거리";
    }
    if (/(야경|타워|전망대|케이블카|대교|광장|observatory|tower|bridge)/.test(haystack)) {
      return "전망·야경";
    }
    return "대표 명소";
  }

  /**
   * 8) 비관광 문서 최종 필터링 + 대중 인기도 스코어링
   */
  function scoreAndRankSpots(enrichedSpots, dest, centerLat, centerLon) {
    const scored = [];
    const seenNames = new Set();
    const cleanDest = dest.replace(/(특별시|광역시|특별자치시|특별자치도|시|군|도)$/, "").toLowerCase();

    enrichedSpots.forEach((spot) => {
      const normalized = spot.name.replace(/\s+/g, "").toLowerCase();
      if (!normalized || seenNames.has(normalized)) return;

      // 본문이 너무 짧거나 동음이의 문구 포함 시 제외
      if (!spot.extract || spot.extract.length < 35) return;
      if (/다음과 같은 뜻이 있다|동음이의|may refer to/i.test(spot.extract)) return;

      // 카테고리 기반 비관광 문서 제외
      const catText = (spot.categories || []).join(" ");
      const hasExcludedCategory = Config.EXCLUDE_CATEGORY_KEYWORDS.some((kw) =>
        catText.includes(kw)
      );
      if (hasExcludedCategory && spot.sourceChannel !== "category") return;

      // 다른 국가/수도/일반 도시 개념 문서 제외 (예: 도쿄 검색 시 런던·번화가 유입 차단)
      if (
        spot.sourceChannel === "search" &&
        /(수도|세계 도시|유럽의 도시|아시아의 도시|도시 계획|상업 지구)/.test(catText) &&
        !catText.toLowerCase().includes(cleanDest)
      ) {
        return;
      }

      // 지리적 거리 및 지역 소속 검증
      let distancePenalty = 0;
      let withinLocalRadius = false;
      if (
        Number.isFinite(centerLat) &&
        Number.isFinite(centerLon) &&
        Number.isFinite(spot.lat) &&
        Number.isFinite(spot.lon)
      ) {
        const km = haversineKm(centerLat, centerLon, spot.lat, spot.lon);
        if (km > 120) return;
        withinLocalRadius = true;
        if (km > 60) distancePenalty = 15;
      }

      // 일반 키워드 검색 후보는 반드시 해당 여행지 소속(카테고리/제목/본문 언급 또는 반경 내 좌표)이어야 함
      if (spot.sourceChannel === "search") {
        const mentionsDestInMeta =
          spot.name.toLowerCase().includes(cleanDest) ||
          catText.toLowerCase().includes(cleanDest) ||
          spot.extract.toLowerCase().includes(cleanDest);
        if (!withinLocalRadius && !mentionsDestInMeta) return;
        // 좌표가 없는 일반 명사/개념 문서(예: "번화가") 배제: 카테고리 또는 제목에 지명이 있어야 통과
        if (!withinLocalRadius && !catText.toLowerCase().includes(cleanDest) && !spot.name.toLowerCase().includes(cleanDest)) {
          return;
        }
      }

      const fullText = `${spot.name} ${spot.extract} ${catText}`.toLowerCase();
      const positiveMatches = Config.ATTRACTION_POSITIVE_KEYWORDS.filter((kw) =>
        fullText.includes(kw.toLowerCase())
      ).length;

      // 카테고리 검증이 안 된 일반 검색 문서인데 관광지 키워드도 전혀 없으면 제외
      if (spot.sourceChannel !== "category" && positiveMatches === 0) return;

      const categoryBonus = spot.sourceChannel === "category" ? 42 : 0;
      const pageviewScore = Math.min(55, Math.log10((spot.pageviews30d || 0) + 1) * 14);
      const imageBonus = spot.imageUrl ? 18 : 0;
      const keywordBonus = Math.min(20, positiveMatches * 5);
      const langBonus = spot.lang === "ko" ? 10 : 0;
      const lengthBonus = spot.extract.length >= 90 ? 6 : 0;

      const totalScore =
        categoryBonus + pageviewScore + imageBonus + keywordBonus + langBonus + lengthBonus - distancePenalty;

      seenNames.add(normalized);
      scored.push(
        Object.assign({}, spot, {
          category: classifySpotCategory(spot),
          popularityScore: Math.round(totalScore)
        })
      );
    });

    scored.sort((a, b) => b.popularityScore - a.popularityScore);
    return scored;
  }

  /**
   * 두 좌표 간 거리(km) 계산
   */
  function haversineKm(lat1, lon1, lat2, lon2) {
    const toRad = (deg) => (deg * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  /**
   * 큐레이션 폴백 데이터 매칭
   */
  function findFallbackEntry(dest) {
    const fb = window.GoodPlace.FallbackData || {};
    if (fb[dest]) return fb[dest];
    const clean = dest.replace(/(특별시|광역시|특별자치도|시|군|도)$/, "");
    if (fb[clean]) return fb[clean];
    const matchedKey = Object.keys(fb).find(
      (k) => k.includes(clean) || clean.includes(k.replace(/도$/, ""))
    );
    return matchedKey ? fb[matchedKey] : null;
  }

  /**
   * 메인 파이프라인: 여행지 입력 -> 실시간 웹 검색 -> 대중 인기 명소 5곳 반환
   */
  async function searchDestination(rawInput, onProgress) {
    const notify = typeof onProgress === "function" ? onProgress : function () {};
    const dest = normalizeDestination(rawInput);

    if (!dest) {
      throw new Error("여행 장소를 입력해 주세요.");
    }

    // Step 1: 지오코딩 & 여행지 대표 정보
    notify(1, 22, `'${dest}' 위치와 현지 정보를 확인하고 있어요...`);
    const [geo, overview] = await Promise.all([
      geocodeDestination(dest),
      fetchDestinationOverview(dest)
    ]);

    const fallback = findFallbackEntry(dest);
    const centerLat = (geo && geo.lat) || (overview && overview.lat) || (fallback && fallback.lat) || null;
    const centerLon = (geo && geo.lon) || (overview && overview.lon) || (fallback && fallback.lon) || null;
    const country = (geo && geo.country) || (fallback && fallback.country) || "";

    // Step 2: 다중 웹 검색 & 날씨 병렬 조회
    notify(2, 48, `실시간 웹 검색으로 '${dest}'의 가볼만한 명소 후보를 수집하고 있어요...`);
    const [weather, catCandidates, koSearchCandidates] = await Promise.all([
      fetchLiveWeather(centerLat, centerLon),
      searchTouristCategoryMembers(dest),
      searchKoWikiAttractions(dest, centerLat, centerLon)
    ]);

    // 후보 병합 및 중복 제거 (검색 결과 + 분류 결과를 균형 있게 합쳐 가나다 편향 방지)
    const mergedMap = new Map();
    const searchSet = new Set(koSearchCandidates.map((i) => i.title));

    // 1순위: 분류와 키워드 검색 양쪽 모두에 등장한 핵심 랜드마크
    catCandidates.forEach((item) => {
      if (searchSet.has(item.title) && !isExcludedTitle(item.title, dest, overview && overview.title)) {
        mergedMap.set(item.title, item);
      }
    });
    // 2순위: 키워드·지리 검색 상위 후보 (가나다 편향 없이 관련도순)
    koSearchCandidates.forEach((item) => {
      if (isExcludedTitle(item.title, dest, overview && overview.title)) return;
      if (!mergedMap.has(item.title)) {
        mergedMap.set(item.title, item);
      }
    });
    // 3순위: 분류 소속 나머지 명소 후보
    catCandidates.forEach((item) => {
      if (isExcludedTitle(item.title, dest, overview && overview.title)) return;
      if (!mergedMap.has(item.title)) {
        mergedMap.set(item.title, item);
      }
    });

    const koTopCandidates = Array.from(mergedMap.values()).slice(0, 40);

    // Step 3: 상세 정보·사진·30일 조회수 인기도 분석
    notify(3, 74, `대중 인기도(조회수·대표성)를 분석해 베스트 5곳을 선별하고 있어요...`);
    let enriched = await enrichCandidates(koTopCandidates, "ko");
    let ranked = scoreAndRankSpots(enriched, dest, centerLat, centerLon);

    // 한국어 결과가 5곳 미만이면 영어 Wikipedia로 보강
    if (ranked.length < 5) {
      const enCandidates = await searchEnWikiAttractions(dest, centerLat, centerLon);
      const uniqueEn = [];
      const seenEn = new Set();
      enCandidates.forEach((c) => {
        if (!seenEn.has(c.title) && !isExcludedTitle(c.title, dest, "")) {
          seenEn.add(c.title);
          uniqueEn.push(c);
        }
      });
      if (uniqueEn.length > 0) {
        const enrichedEn = await enrichCandidates(uniqueEn.slice(0, 14), "en");
        const rankedEn = scoreAndRankSpots(enrichedEn, dest, centerLat, centerLon);
        const existingNames = new Set(ranked.map((s) => s.name.toLowerCase()));
        rankedEn.forEach((s) => {
          if (!existingNames.has(s.name.toLowerCase())) {
            ranked.push(s);
          }
        });
      }
    }

    let searchMode = "live";
    let finalSpots = ranked.slice(0, 5);

    // 네트워크 제한 등으로 5곳 미만인 경우 큐레이션 폴백 보강
    if (finalSpots.length < 5 && fallback && Array.isArray(fallback.spots)) {
      const existingNames = new Set(finalSpots.map((s) => s.name.replace(/\s+/g, "").toLowerCase()));
      fallback.spots.forEach((fbSpot) => {
        if (finalSpots.length >= 5) return;
        const key = fbSpot.name.replace(/\s+/g, "").toLowerCase();
        if (!existingNames.has(key)) {
          existingNames.add(key);
          finalSpots.push(
            Object.assign(
              {
                imageUrl: "",
                categories: [],
                sourceChannel: "curated",
                lang: "ko",
                popularityScore: 70
              },
              fbSpot
            )
          );
        }
      });
      searchMode = ranked.length === 0 ? "curated" : "hybrid";
    }

    // 폴백 매칭도 없고 실시간 검색도 5곳 미만인 극단적 오프라인/희귀 지명 대비
    if (finalSpots.length < 5) {
      searchMode = ranked.length === 0 ? "curated" : "hybrid";
      const genericTemplates = [
        {
          name: `${dest} 중앙 광장 및 구도심 산책로`,
          category: "로컬·거리",
          extract: `${dest}의 일상과 역사가 가장 생생하게 교차하는 중심 구역으로, 지역 특유의 건축물과 골목 분위기를 여유롭게 감상하기 좋습니다.`
        },
        {
          name: `${dest} 대표 자연 공원`,
          category: "자연·풍경",
          extract: `사계절 변화하는 자연 풍광 속에서 산책과 휴식을 즐길 수 있는 ${dest}의 대표적인 힐링 명소입니다.`
        },
        {
          name: `${dest} 역사 문화 박물관`,
          category: "문화·예술",
          extract: `${dest}가 걸어온 시간과 고유한 생활 문화를 한눈에 이해할 수 있는 대표 문화 공간입니다.`
        },
        {
          name: `${dest} 전통시장 먹거리 골목`,
          category: "로컬·거리",
          extract: `현지인들의 활기찬 일상을 엿보며 지역 별미와 소박한 기념품을 만날 수 있는 인기 로컬 스팟입니다.`
        },
        {
          name: `${dest} 파노라마 전망 포인트`,
          category: "전망·야경",
          extract: `해 질 녘 붉은 노을과 함께 ${dest}의 전경과 밤 불빛을 한눈에 담을 수 있는 감성 전망 명소입니다.`
        }
      ];

      genericTemplates.forEach((tpl, idx) => {
        if (finalSpots.length >= 5) return;
        finalSpots.push({
          name: tpl.name,
          category: tpl.category,
          extract: tpl.extract,
          imageUrl: "",
          lat: Number.isFinite(centerLat) ? centerLat + (idx - 2) * 0.012 : null,
          lon: Number.isFinite(centerLon) ? centerLon + (idx % 2 === 0 ? 0.014 : -0.014) : null,
          sourceUrl: `https://ko.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(dest)}`,
          pageviews30d: 0,
          sourceChannel: "generated",
          lang: "ko",
          popularityScore: 50 - idx
        });
      });
    }

    // 인기 순위 부여 (1~5)
    finalSpots = finalSpots.slice(0, 5).map((spot, index) =>
      Object.assign({}, spot, { popularityRank: index + 1 })
    );

    // 커버 이미지 결정 (대표 명소 실사 사진 우선 -> 여행지 개요 사진 순, 시청/로고 제외)
    const overviewScenic = overview && isScenicPhotoUrl(overview.coverImage) ? overview.coverImage : "";
    const topSpotScenic = (finalSpots.find((s) => s.imageUrl && isScenicPhotoUrl(s.imageUrl)) || {}).imageUrl || "";
    const coverImage = topSpotScenic || overviewScenic || "";

    // Step 4 완료 알림
    notify(4, 96, `선별된 인기 명소 5곳으로 생생한 여행 블로그를 집필하고 있어요...`);

    return {
      destination: dest,
      country,
      overview:
        (overview && overview.extract) ||
        (fallback && fallback.overview) ||
        `${dest}은(는) 다채로운 풍경과 이야기가 살아 숨 쉬는 매력적인 여행지입니다.`,
      coverImage,
      coordinates: { lat: centerLat, lon: centerLon },
      weather,
      searchMode,
      searchedAt: new Date().toISOString(),
      spots: finalSpots
    };
  }

  return {
    normalizeDestination,
    searchDestination
  };
})();
