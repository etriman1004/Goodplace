/* ==========================================================================
   GoodPlace Application Controller
   검색 실행, 뷰 전환, 아카이브(localStorage), URL 해시 라우팅, 토스트 제어
   ========================================================================== */

window.GoodPlace = window.GoodPlace || {};

window.GoodPlace.App = (function () {
  const Config = window.GoodPlace.Config;
  const WebSearch = window.GoodPlace.WebSearch;
  const BlogGenerator = window.GoodPlace.BlogGenerator;
  const UI = window.GoodPlace.UIRenderer;

  let currentPost = null;
  let toastTimer = null;

  const dom = {};

  function cacheDom() {
    dom.landingView = document.getElementById("landingView");
    dom.loadingView = document.getElementById("loadingView");
    dom.blogView = document.getElementById("blogView");
    dom.blogContentRoot = document.getElementById("blogContentRoot");

    dom.landingForm = document.getElementById("landingSearchForm");
    dom.destinationInput = document.getElementById("destinationInput");
    dom.clearInputBtn = document.getElementById("clearInputBtn");
    dom.bottomForm = document.getElementById("bottomSearchForm");
    dom.bottomInput = document.getElementById("bottomDestinationInput");

    dom.quickPicksList = document.getElementById("quickPicksList");
    dom.featuredPostcards = document.getElementById("featuredPostcards");

    dom.brandHomeLink = document.getElementById("brandHomeLink");
    dom.navHomeBtn = document.getElementById("navHomeBtn");
    dom.navArchiveBtn = document.getElementById("navArchiveBtn");
    dom.archiveCountBadge = document.getElementById("archiveCountBadge");
    dom.archiveDrawer = document.getElementById("archiveDrawer");
    dom.archiveBackdrop = document.getElementById("archiveBackdrop");
    dom.closeArchiveBtn = document.getElementById("closeArchiveBtn");
    dom.archiveList = document.getElementById("archiveList");

    dom.readingProgress = document.getElementById("readingProgress");
    dom.readingProgressBar = document.getElementById("readingProgressBar");
    dom.toast = document.getElementById("toast");
  }

  /* ---------- LocalStorage Helpers ---------- */
  function loadArchive() {
    try {
      const raw = localStorage.getItem(Config.STORAGE_KEYS.ARCHIVE);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function saveToArchive(post) {
    try {
      const list = loadArchive().filter((item) => item.destination !== post.destination);
      list.unshift(post);
      const trimmed = list.slice(0, 12);
      localStorage.setItem(Config.STORAGE_KEYS.ARCHIVE, JSON.stringify(trimmed));
      UI.renderArchiveList(dom.archiveList, dom.archiveCountBadge, trimmed);
    } catch (_) {
      // storage quota ignore
    }
  }

  function deleteFromArchive(id) {
    try {
      const list = loadArchive().filter((item) => item.id !== id);
      localStorage.setItem(Config.STORAGE_KEYS.ARCHIVE, JSON.stringify(list));
      UI.renderArchiveList(dom.archiveList, dom.archiveCountBadge, list);
      showToast("서재에서 해당 여행기를 삭제했습니다.");
    } catch (_) {
      // ignore
    }
  }

  function loadLikes() {
    try {
      const raw = localStorage.getItem(Config.STORAGE_KEYS.LIKES);
      return raw ? JSON.parse(raw) : {};
    } catch (_) {
      return {};
    }
  }

  function toggleLike(destination) {
    const likes = loadLikes();
    const current = likes[destination] || { liked: false, count: 12 };
    const nextLiked = !current.liked;
    const nextCount = nextLiked ? current.count + 1 : Math.max(0, current.count - 1);
    likes[destination] = { liked: nextLiked, count: nextCount };
    try {
      localStorage.setItem(Config.STORAGE_KEYS.LIKES, JSON.stringify(likes));
    } catch (_) {
      // ignore
    }
    return likes[destination];
  }

  /* ---------- View Switching ---------- */
  function showView(viewName) {
    dom.landingView.hidden = viewName !== "landing";
    dom.loadingView.hidden = viewName !== "loading";
    dom.blogView.hidden = viewName !== "blog";

    if (viewName !== "blog" && dom.readingProgressBar) {
      dom.readingProgressBar.style.width = "0%";
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openArchiveDrawer() {
    UI.renderArchiveList(dom.archiveList, dom.archiveCountBadge, loadArchive());
    dom.archiveBackdrop.hidden = false;
    dom.archiveDrawer.classList.add("is-open");
    dom.archiveDrawer.setAttribute("aria-hidden", "false");
    dom.navArchiveBtn.setAttribute("aria-expanded", "true");
  }

  function closeArchiveDrawer() {
    dom.archiveBackdrop.hidden = true;
    dom.archiveDrawer.classList.remove("is-open");
    dom.archiveDrawer.setAttribute("aria-hidden", "true");
    dom.navArchiveBtn.setAttribute("aria-expanded", "false");
  }

  function showToast(message) {
    if (!dom.toast) return;
    dom.toast.textContent = message;
    dom.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      dom.toast.hidden = true;
    }, 2800);
  }

  /* ---------- Core Destination Search & Blog Rendering ---------- */
  async function handleDestinationSearch(rawQuery) {
    const dest = WebSearch.normalizeDestination(rawQuery);
    if (!dest) {
      showToast("여행하고 싶은 장소 이름을 입력해 주세요.");
      if (dom.destinationInput) dom.destinationInput.focus();
      return;
    }

    closeArchiveDrawer();
    showView("loading");
    UI.updateLoadingProgress(1, 15, `'${dest}'의 여행 정보를 탐색하고 있어요...`, dest);

    // URL 해시 업데이트
    const targetHash = `#place=${encodeURIComponent(dest)}`;
    if (window.location.hash !== targetHash) {
      history.replaceState(null, "", targetHash);
    }

    try {
      const researchResult = await WebSearch.searchDestination(
        dest,
        (step, percent, message) => {
          UI.updateLoadingProgress(step, percent, message, dest);
        }
      );

      const post = BlogGenerator.generateBlogPost(researchResult);
      // 자연스러운 전환을 위한 짧은 마무리 연출
      UI.updateLoadingProgress(4, 100, `'${dest}' 여행 블로그가 완성되었습니다!`, dest);
      await new Promise((resolve) => setTimeout(resolve, 260));

      displayBlogPost(post, true);
    } catch (err) {
      console.error("[GoodPlace] 검색 오류:", err);
      showView("landing");
      showToast(err && err.message ? err.message : "여행지 검색 중 문제가 발생했습니다.");
    }
  }

  function displayBlogPost(post, shouldSave) {
    currentPost = post;
    if (shouldSave) {
      saveToArchive(post);
    }

    const likes = loadLikes();
    const likeEntry = likes[post.destination] || { liked: false, count: 12 };

    UI.renderBlogPost(dom.blogContentRoot, post, {
      isLiked: likeEntry.liked,
      likeCount: likeEntry.count
    });
    document.title = `${post.destination} 인기 명소 5선 — GoodPlace`;
    showView("blog");
    bindBlogViewActions();
  }

  function bindBlogViewActions() {
    const backBtn = document.getElementById("backToLandingBtn");
    const likeBtn = document.getElementById("likePostBtn");
    const copyBtn = document.getElementById("copyMarkdownBtn");
    const printBtn = document.getElementById("printBlogBtn");
    const archiveBtn = document.getElementById("openArchiveFromPostBtn");

    if (backBtn) {
      backBtn.addEventListener("click", goHome);
    }

    if (likeBtn && currentPost) {
      likeBtn.addEventListener("click", () => {
        const updated = toggleLike(currentPost.destination);
        likeBtn.classList.toggle("is-active", updated.liked);
        const iconSpan = likeBtn.querySelector("span[aria-hidden='true']");
        const countEl = document.getElementById("likeCountText");
        if (iconSpan) iconSpan.textContent = updated.liked ? "❤️" : "🤍";
        if (countEl) countEl.textContent = String(updated.count);
        showToast(updated.liked ? "이 여행기에 공감을 남겼어요!" : "공감을 취소했습니다.");
      });
    }

    if (copyBtn && currentPost) {
      copyBtn.addEventListener("click", async () => {
        const md = BlogGenerator.toMarkdown(currentPost);
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(md);
          } else {
            const ta = document.createElement("textarea");
            ta.value = md;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand("copy");
            document.body.removeChild(ta);
          }
          showToast("여행 블로그 글(마크다운)이 클립보드에 복사되었습니다!");
        } catch (_) {
          showToast("복사에 실패했습니다. 브라우저 권한을 확인해 주세요.");
        }
      });
    }

    if (printBtn) {
      printBtn.addEventListener("click", () => window.print());
    }

    if (archiveBtn) {
      archiveBtn.addEventListener("click", openArchiveDrawer);
    }
  }

  function goHome() {
    document.title = "GoodPlace — 오늘 떠나는 나만의 여행 매거진";
    history.replaceState(null, "", "#home");
    showView("landing");
    if (dom.destinationInput) {
      dom.destinationInput.focus();
    }
  }

  /**
   * 랜딩 엽서 이미지에 실제 위키백과 썸네일을 부드럽게 업그레이드
   */
  async function hydratePostcardThumbnails() {
    const imgs = document.querySelectorAll("img[data-wiki-thumb]");
    const titles = Array.from(imgs).map((img) => img.getAttribute("data-wiki-thumb"));
    if (titles.length === 0) return;

    try {
      const params = new URLSearchParams({
        origin: "*",
        format: "json",
        formatversion: "2",
        action: "query",
        titles: titles.join("|"),
        prop: "pageimages",
        piprop: "thumbnail",
        pithumbsize: 720,
        redirects: 1
      });
      const res = await fetch(`${Config.API.KO_WIKI}?${params.toString()}`);
      if (!res.ok) return;
      const data = await res.json();
      const pages = (data.query && data.query.pages) || [];

      const thumbMap = new Map();
      pages.forEach((p) => {
        if (p.title && p.thumbnail && p.thumbnail.source) {
          thumbMap.set(p.title, p.thumbnail.source);
        }
      });

      // 리다이렉트 매핑 반영 (예: "경주" -> "경주시")
      const redirects = (data.query && data.query.redirects) || [];
      redirects.forEach((r) => {
        if (thumbMap.has(r.to)) {
          thumbMap.set(r.from, thumbMap.get(r.to));
        }
      });

      imgs.forEach((img) => {
        const key = img.getAttribute("data-wiki-thumb");
        const realSrc = thumbMap.get(key);
        if (realSrc && !/\.svg(\.png)?(\?|$)/i.test(realSrc)) {
          const preloader = new Image();
          preloader.onload = () => {
            if (preloader.naturalWidth > 0) {
              img.src = realSrc;
            }
          };
          preloader.src = realSrc;
        }
      });
    } catch (_) {
      // 오프라인 시 기본 SVG 포스터 유지
    }
  }

  /* ---------- Event Binding ---------- */
  function bindEvents() {
    dom.landingForm.addEventListener("submit", (e) => {
      e.preventDefault();
      handleDestinationSearch(dom.destinationInput.value);
    });

    dom.destinationInput.addEventListener("input", () => {
      dom.clearInputBtn.hidden = !dom.destinationInput.value.trim();
    });

    dom.clearInputBtn.addEventListener("click", () => {
      dom.destinationInput.value = "";
      dom.clearInputBtn.hidden = true;
      dom.destinationInput.focus();
    });

    dom.bottomForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = dom.bottomInput.value;
      dom.bottomInput.value = "";
      handleDestinationSearch(val);
    });

    // 빠른 선택 칩 & 추천 엽서 클릭 위임
    document.addEventListener("click", (e) => {
      const target = e.target.closest("[data-destination]");
      if (target) {
        const dest = target.getAttribute("data-destination");
        dom.destinationInput.value = dest;
        dom.clearInputBtn.hidden = false;
        handleDestinationSearch(dest);
      }
    });

    // 헤더 네비게이션
    dom.brandHomeLink.addEventListener("click", (e) => {
      e.preventDefault();
      goHome();
    });
    dom.navHomeBtn.addEventListener("click", goHome);
    dom.navArchiveBtn.addEventListener("click", openArchiveDrawer);
    dom.closeArchiveBtn.addEventListener("click", closeArchiveDrawer);
    dom.archiveBackdrop.addEventListener("click", closeArchiveDrawer);

    // 서재 목록 클릭 위임
    dom.archiveList.addEventListener("click", (e) => {
      const delBtn = e.target.closest("[data-delete-id]");
      if (delBtn) {
        deleteFromArchive(delBtn.getAttribute("data-delete-id"));
        return;
      }
      const openBtn = e.target.closest("[data-open-id]");
      if (openBtn) {
        const id = openBtn.getAttribute("data-open-id");
        const found = loadArchive().find((item) => item.id === id);
        if (found) {
          closeArchiveDrawer();
          history.replaceState(null, "", `#place=${encodeURIComponent(found.destination)}`);
          displayBlogPost(found, false);
        }
      }
    });

    // ESC 키로 드로어 닫기
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && dom.archiveDrawer.classList.contains("is-open")) {
        closeArchiveDrawer();
      }
    });

    // 블로그 읽기 진행률 바
    window.addEventListener(
      "scroll",
      () => {
        if (dom.blogView.hidden || !dom.readingProgressBar) return;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        if (docHeight <= 0) return;
        const pct = Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100));
        dom.readingProgressBar.style.width = `${pct.toFixed(1)}%`;
      },
      { passive: true }
    );
  }

  function init() {
    cacheDom();
    UI.renderQuickPicks(dom.quickPicksList, Config.QUICK_PICKS);
    UI.renderFeaturedPostcards(dom.featuredPostcards, Config.FEATURED_POSTCARDS);
    UI.renderArchiveList(dom.archiveList, dom.archiveCountBadge, loadArchive());
    bindEvents();
    hydratePostcardThumbnails();

    // URL 해시에 여행지가 지정되어 있으면 자동 검색 실행
    const hash = window.location.hash || "";
    const match = hash.match(/^#place=(.+)$/);
    if (match && match[1]) {
      const decoded = decodeURIComponent(match[1]);
      dom.destinationInput.value = decoded;
      dom.clearInputBtn.hidden = false;
      handleDestinationSearch(decoded);
    }
  }

  document.addEventListener("DOMContentLoaded", init);

  return {
    handleDestinationSearch,
    goHome
  };
})();
