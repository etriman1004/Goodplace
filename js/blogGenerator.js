/* ==========================================================================
   GoodPlace First-Person Travel Blog Generator
   웹 검색으로 확보한 인기 명소 5곳을 '직접 여행을 다녀온 것처럼'
   아침부터 저녁까지의 1인칭 매거진 블로그 포스트로 구성합니다.
   ========================================================================== */

window.GoodPlace = window.GoodPlace || {};

window.GoodPlace.BlogGenerator = (function () {
  const TIME_SLOTS = [
    {
      slotIndex: 1,
      timeLabel: "09:30 · 아침의 첫 발걸음",
      shortTime: "09:30 오전",
      preferredCategories: ["자연·풍경", "역사·유적"],
      recommendedTime: "오전 9시~11시 (한적한 오전 시간대)",
      duration: "약 1시간 30분"
    },
    {
      slotIndex: 2,
      timeLabel: "11:30 · 한낮의 깊은 이야기",
      shortTime: "11:30 점심 무렵",
      preferredCategories: ["역사·유적", "문화·예술", "대표 명소"],
      recommendedTime: "오전 11시~오후 1시",
      duration: "약 1시간 30분"
    },
    {
      slotIndex: 3,
      timeLabel: "14:00 · 여유로운 오후 산책",
      shortTime: "14:00 오후",
      preferredCategories: ["로컬·거리", "문화·예술", "자연·풍경"],
      recommendedTime: "오후 2시~4시",
      duration: "약 1시간 30분 ~ 2시간"
    },
    {
      slotIndex: 4,
      timeLabel: "17:00 · 노을이 머무는 시간",
      shortTime: "17:00 노을 질 때",
      preferredCategories: ["전망·야경", "자연·풍경", "로컬·거리"],
      recommendedTime: "일몰 1시간 전 방문 추천",
      duration: "약 1시간 20분"
    },
    {
      slotIndex: 5,
      timeLabel: "19:30 · 여행의 완벽한 피날레",
      shortTime: "19:30 저녁·야경",
      preferredCategories: ["전망·야경", "로컬·거리", "대표 명소"],
      recommendedTime: "저녁 7시 이후 (야경 점등 시간)",
      duration: "약 1시간 30분"
    }
  ];

  /**
   * 5곳의 명소를 아침->저녁 하루 동선에 가장 어울리는 순서로 배치
   */
  function arrangeChronologicalItinerary(spots) {
    const remaining = spots.slice();
    const ordered = new Array(5).fill(null);

    // 야경/전망 성격 명소는 후반부(4, 5번)에 우선 배치
    for (let i = TIME_SLOTS.length - 1; i >= 0; i--) {
      const slot = TIME_SLOTS[i];
      if (i >= 3) {
        const matchIdx = remaining.findIndex((s) =>
          slot.preferredCategories.includes(s.category)
        );
        if (matchIdx !== -1) {
          ordered[i] = remaining.splice(matchIdx, 1)[0];
        }
      }
    }

    // 나머지 슬롯(오전~오후)에 적합한 명소 배치
    for (let i = 0; i < TIME_SLOTS.length; i++) {
      if (ordered[i]) continue;
      const slot = TIME_SLOTS[i];
      const matchIdx = remaining.findIndex((s) =>
        slot.preferredCategories.includes(s.category)
      );
      if (matchIdx !== -1) {
        ordered[i] = remaining.splice(matchIdx, 1)[0];
      } else if (remaining.length > 0) {
        ordered[i] = remaining.shift();
      }
    }

    return ordered.filter(Boolean).map((spot, idx) => ({
      spot,
      slot: TIME_SLOTS[idx]
    }));
  }

  /**
   * 받침 유무에 따른 한국어 조사 선택
   */
  function josa(word, withBatchim, withoutBatchim) {
    const clean = String(word || "").trim();
    if (!clean) return withoutBatchim;
    const lastChar = clean.charCodeAt(clean.length - 1);
    if (lastChar < 0xac00 || lastChar > 0xd7a3) return withoutBatchim;
    const hasBatchim = (lastChar - 0xac00) % 28 !== 0;
    return hasBatchim ? withBatchim : withoutBatchim;
  }

  /**
   * 챕터별(1~5) 다채로운 1인칭 도입부·소감·인용구 생성
   */
  function buildChapterNarrative(dest, spot, slot, index) {
    const name = spot.name;
    const eul = josa(name, "을", "를");
    const eun = josa(name, "은", "는");
    const iGa = josa(name, "이", "가");

    const openings = [
      `${dest} 여행의 첫 단추를 꿰기 위해 아침 공기가 가장 상쾌한 시간에 ${name}${eul} 찾았습니다. 이른 발걸음 덕분에 서두르지 않고 풍경 하나하나를 눈에 담으며 오늘 하루의 설렘을 천천히 열어갈 수 있었어요.`,
      `첫 번째 장소의 여운을 안고 다음으로 발걸음을 옮긴 곳은 ${dest}에서 빠질 수 없는 ${name}입니다. 도착하자마자 주변의 공기가 사뭇 달라지는 느낌에 자연스레 걸음이 느려졌고, 카메라를 꺼내 들 수밖에 없었죠.`,
      `오후 햇살이 부드럽게 내려앉을 무렵, 여행의 리듬을 한층 풍성하게 만들어 줄 ${name}에 도착했습니다. 걷는 내내 이곳만의 고유한 분위기가 오감으로 전해져서 잠시 시간을 잊고 머물고 싶어졌어요.`,
      `하늘빛이 서서히 따뜻한 황금색으로 물들기 시작할 때쯤 ${name}${eul} 향해 발걸음을 재촉했습니다. 낮과는 또 다른 빛의 결이 공간 전체를 감싸 안아, 하루 중 가장 영화 같은 장면을 마주한 순간이었어요.`,
      `오늘 ${dest} 여행의 대미를 장식할 마지막 코스로 ${name}${eul} 선택했습니다. 저녁 바람을 맞으며 하루 동안 걸어온 길들을 떠올려 보니, 왜 수많은 여행자가 이곳을 여행의 하이라이트로 꼽는지 단번에 고개가 끄덕여졌습니다.`
    ];

    const categoryClosings = {
      "자연·풍경": `잠시 자리에 멈춰 서서 바람 소리와 탁 트인 풍경을 바라보는 것만으로도 마음이 한결 가벼워졌습니다. 자연이 선물하는 가장 순수한 쉼표 같은 공간이었어요.`,
      "역사·유적": `오랜 세월을 견뎌온 건축과 흔적 앞에 서니 책이나 사진으로만 보던 것과는 비교할 수 없는 깊은 울림이 전해졌습니다. ${dest}의 뿌리를 온전히 느낄 수 있는 뜻깊은 시간이었습니다.`,
      "문화·예술": `공간 곳곳에 배어 있는 섬세한 디테일과 이야기들을 천천히 음미하다 보니 예상보다 훨씬 오래 머무르게 되었어요. 여행에 지적이고 감각적인 여운을 더해 주는 곳이었습니다.`,
      "로컬·거리": `화려한 관광지를 넘어 현지인들의 온기와 활기찬 숨결을 가장 가까이서 마주할 수 있어 정말 반가웠습니다. 골목 모퉁이마다 소소한 즐거움이 숨어 있어 걷는 내내 미소가 지어졌어요.`,
      "전망·야경": `눈앞에 파노라마처럼 펼쳐진 풍경은 말로 다 표현하기 어려울 만큼 벅찬 감동을 안겨주었습니다. 셔터를 누르는 손길보다 두 눈에 오래오래 담아두고 싶었던 순간이었어요.`,
      "대표 명소": `${dest}${eul} 대표하는 인기 명소답게 처음 방문한 저에게도 단번에 강렬한 인상을 남겨주었습니다. 누구와 함께 다시 와도 분명 만족할 만한 완벽한 여행 스팟이에요.`
    };

    const quotes = [
      `“${name}${eun} 사진 한 장으로 다 담기지 않는, 현장의 공기와 빛까지 함께 기억되는 곳이었어요.”`,
      `“${dest}의 진짜 매력을 알고 싶다면, ${name}에서 최소 한 시간은 여유롭게 걸어보시길 권해드려요.”`,
      `“수많은 여행자의 발길이 이어지는 데는 역시 분명한 이유가 있었습니다. ${name}의 여운이 오래 남네요.”`,
      `“빛이 기울어가는 시간의 ${name}${iGa} 선물한 풍경은 이번 ${dest} 여행에서 가장 빛나는 한 페이지였습니다.”`,
      `“하루의 끝에 마주한 ${name} 덕분에 이번 ${dest} 여행이 완벽한 한 편의 영화처럼 마무리되었습니다.”`
    ];

    const photoTips = {
      "자연·풍경": "인물과 배경을 1:2 비율로 담고, 순광 시간대에 하늘과 수평선을 넓게 잡아 보세요.",
      "역사·유적": "처마나 기둥, 성벽의 선을 대각선 구도로 활용하면 공간의 깊이감이 살아납니다.",
      "문화·예술": "외관 전경과 함께 입구 프레임이나 창문 너머 빛이 드는 지점을 포착해 보세요.",
      "로컬·거리": "골목 안쪽으로 시선이 이어지는 소실점 구도와 현지 간판·소품 디테일이 잘 어울립니다.",
      "전망·야경": "해 질 녘 매직아워(일몰 후 20분)에 난간이나 구조물에 손을 고정해 촬영하면 선명합니다.",
      "대표 명소": "정면 구도에서 한 걸음 옆으로 이동해 주변 풍경과 함께 담으면 한결 여유로운 사진이 나옵니다."
    };

    const leadSummaries = [
      `${dest} 여행의 설렘을 여는 상쾌한 첫 번째 코스`,
      `${dest}의 깊은 이야기와 매력을 만나는 핵심 명소`,
      `오후의 여유와 감성이 가득 채워지는 인기 스팟`,
      `노을빛과 함께 가장 아름답게 빛나는 풍경 포인트`,
      `${dest}의 하루를 완벽하게 매듭짓는 피날레 명소`
    ];

    const factParagraph = buildFactParagraph(spot);

    return {
      lead: leadSummaries[index],
      paragraphs: [
        openings[index],
        factParagraph,
        categoryClosings[spot.category] || categoryClosings["대표 명소"]
      ],
      quote: quotes[index],
      fieldNote: {
        recommendedTime: slot.recommendedTime,
        duration: slot.duration,
        photoTip: photoTips[spot.category] || photoTips["대표 명소"]
      }
    };
  }

  /**
   * 웹 검색 요약문을 자연스러운 1인칭 블로그 본문 단락으로 다듬기
   */
  function buildFactParagraph(spot) {
    const clean = (spot.extract || "").trim();
    if (!clean) {
      return `실제로 마주한 ${spot.name}은(는) 명성만큼이나 인상적인 분위기를 품고 있었습니다. 주변 풍경과 어우러진 고유한 매력 덕분에 머무는 내내 지루할 틈이 없었어요.`;
    }
    const endsWithPunct = /[.!?。]$/.test(clean);
    const formattedFact = endsWithPunct ? clean : `${clean}.`;
    return `이곳을 천천히 둘러보며 왜 대중적으로 오랜 사랑을 받는지 새삼 실감할 수 있었어요. ${formattedFact} 직접 눈으로 확인하고 걸어보니 기대했던 것보다 훨씬 입체적인 매력이 살아 있었습니다.`;
  }

  /**
   * 날짜 포맷 (한국어)
   */
  function formatKoreanDate(isoString) {
    const d = isoString ? new Date(isoString) : new Date();
    return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 기록`;
  }

  /**
   * 여행지명 기반 매거진 헤드라인 생성
   */
  function buildHeadline(dest) {
    const themes = [
      `바람과 이야기가 머무는 곳, ${dest}에서 보낸 완벽한 하루`,
      `발길 닿는 곳마다 풍경이 되었던 ${dest} 감성 여행기`,
      `처음 떠나도 실패 없는 ${dest}, 직접 걸어본 베스트 5 코스`
    ];
    let hash = 0;
    for (let i = 0; i < dest.length; i++) {
      hash = (hash * 31 + dest.charCodeAt(i)) % 997;
    }
    return themes[hash % themes.length];
  }

  /**
   * 최종 블로그 포스트 객체 생성
   */
  function generateBlogPost(researchData) {
    const dest = researchData.destination;
    const countrySuffix = researchData.country ? ` · ${researchData.country}` : "";
    const ordered = arrangeChronologicalItinerary(researchData.spots);

    const chapters = ordered.map(({ spot, slot }, idx) => {
      const narrative = buildChapterNarrative(dest, spot, slot, idx);
      const naverMapUrl = `https://map.naver.com/p/search/${encodeURIComponent(`${dest} ${spot.name}`)}`;
      const googleMapUrl =
        Number.isFinite(spot.lat) && Number.isFinite(spot.lon)
          ? `https://www.google.com/maps/search/?api=1&query=${spot.lat},${spot.lon}`
          : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${dest} ${spot.name}`)}`;

      return {
        stopNumber: idx + 1,
        anchorId: `spot-${idx + 1}`,
        timeLabel: slot.timeLabel,
        shortTime: slot.shortTime,
        name: spot.name,
        category: spot.category,
        popularityRank: spot.popularityRank,
        pageviews30d: spot.pageviews30d || 0,
        imageUrl: spot.imageUrl || "",
        lat: spot.lat,
        lon: spot.lon,
        sourceUrl: spot.sourceUrl || "",
        naverMapUrl,
        googleMapUrl,
        lead: narrative.lead,
        paragraphs: narrative.paragraphs,
        quote: narrative.quote,
        fieldNote: narrative.fieldNote
      };
    });

    const spotNamesSummary = chapters.map((c) => c.name).join(" → ");
    const eul = josa(dest, "을", "를");

    const prologue = [
      `오랫동안 마음속 위시리스트에만 담아두었던 ${dest}${eul} 드디어 직접 다녀왔습니다. 기차와 비행기, 혹은 가벼운 운동화 한 켤레로 마주한 ${dest}${countrySuffix}의 공기는 도착한 첫 순간부터 일상의 피로를 단번에 잊게 해 주었어요.`,
      `${researchData.overview} 이번 여행에서는 수많은 볼거리 중에서도 대중적으로 가장 큰 사랑을 받는 핵심 명소 5곳(${spotNamesSummary})을 엄선해 아침부터 저녁까지 천천히 걸어보았습니다. 마치 함께 여행하는 기분으로 오늘의 기록을 따라와 보세요.`
    ];

    const epilogue = `아침의 상쾌한 시작이었던 ${chapters[0].name}부터 하루의 마지막 여운을 채워준 ${chapters[chapters.length - 1].name}까지, ${dest}에서 보낸 시간은 매 순간이 작은 선물 같았습니다. 대중적으로 사랑받는 명소 5곳을 따라 걷다 보니 이 도시가 왜 그토록 많은 이들에게 특별한 기억으로 남는지 자연스럽게 이해할 수 있었어요. 조만간 떠나실 여러분의 ${dest} 여행에도 오늘의 기록이 든든한 나침반이 되어 드리길 바랍니다.`;

    const post = {
      id: `post_${encodeURIComponent(dest)}_${Date.now()}`,
      destination: dest,
      country: researchData.country,
      title: buildHeadline(dest),
      subtitle: `실시간 웹 검색으로 선별한 ${dest} 대중 인기 명소 5곳 — 아침부터 야경까지 직접 걸어본 원데이 트래블 저널`,
      author: "에디터 굿플레이스",
      dateLabel: formatKoreanDate(researchData.searchedAt),
      readingTime: "약 5분 소요",
      coverImage: researchData.coverImage,
      coordinates: researchData.coordinates,
      weather: researchData.weather,
      searchMode: researchData.searchMode,
      searchedAt: researchData.searchedAt,
      prologue,
      chapters,
      epilogue
    };

    return post;
  }

  /**
   * 블로그 포스트를 복사 가능한 깔끔한 마크다운으로 변환
   */
  function toMarkdown(post) {
    const lines = [
      `# ${post.title}`,
      `> ${post.subtitle}`,
      "",
      `- **여행지**: ${post.destination}${post.country ? ` (${post.country})` : ""}`,
      `- **작성**: ${post.author} · ${post.dateLabel}`,
      post.weather ? `- **현지 날씨**: ${post.weather.icon} ${post.weather.temperature}°C (${post.weather.label})` : "",
      "",
      "## 여행을 시작하며",
      ...post.prologue.map((p) => `${p}\n`),
      "## 오늘의 인기 명소 5곳 동선",
      ...post.chapters.map((c) => `${c.stopNumber}. **${c.name}** (${c.shortTime} · ${c.category} · 인기 TOP ${c.popularityRank})`),
      ""
    ].filter((l) => l !== null);

    post.chapters.forEach((c) => {
      lines.push(`---`, "");
      lines.push(`## STOP 0${c.stopNumber}. ${c.name}`);
      lines.push(`*${c.timeLabel} | ${c.category} | 대중 인기 TOP ${c.popularityRank}*`, "");
      c.paragraphs.forEach((p) => lines.push(p, ""));
      lines.push(`> ${c.quote}`, "");
      lines.push(`- **추천 시간**: ${c.fieldNote.recommendedTime}`);
      lines.push(`- **권장 체류**: ${c.fieldNote.duration}`);
      lines.push(`- **촬영 포인트**: ${c.fieldNote.photoTip}`);
      if (c.sourceUrl) lines.push(`- **정보 출처**: ${c.sourceUrl}`);
      lines.push("");
    });

    lines.push("---", "", "## 여행을 마치며", post.epilogue, "");
    return lines.join("\n");
  }

  return {
    generateBlogPost,
    toMarkdown
  };
})();
