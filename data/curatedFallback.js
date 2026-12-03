/* ==========================================================================
   GoodPlace Curated Fallback Dataset
   오프라인·네트워크 제한 또는 실시간 검색 결과가 부족할 때
   대중적으로 가장 사랑받는 5대 명소를 안정적으로 보강합니다.
   ========================================================================== */

window.GoodPlace = window.GoodPlace || {};

window.GoodPlace.FallbackData = {
  "제주도": {
    destination: "제주도",
    country: "대한민국",
    lat: 33.4996,
    lon: 126.5312,
    overview: "화산 활동이 빚어낸 웅장한 오름과 주상절리, 맑은 에메랄드빛 해변이 섬 전체에 펼쳐진 대한민국 대표 휴양지입니다.",
    spots: [
      {
        name: "성산일출봉",
        category: "자연·풍경",
        extract: "제주 동쪽 바다 위로 우뚝 솟은 화산 분화구로, 유네스코 세계자연유산에 등재된 제주 대표 랜드마크입니다. 정상 분화구에서 내려다보는 드넓은 바다와 초원 풍경이 장관을 이룹니다.",
        lat: 33.4581,
        lon: 126.9425,
        sourceUrl: "https://ko.wikipedia.org/wiki/성산일출봉",
        pageviews30d: 32500
      },
      {
        name: "협재해수욕장",
        category: "자연·풍경",
        extract: "조개껍질이 섞인 고운 백사장과 비양도가 한눈에 들어오는 투명한 에메랄드빛 바다가 어우러진 제주 서부 최고의 해변입니다.",
        lat: 33.3941,
        lon: 126.2397,
        sourceUrl: "https://ko.wikipedia.org/wiki/협재해수욕장",
        pageviews30d: 18400
      },
      {
        name: "우도",
        category: "자연·풍경",
        extract: "소가 누워 있는 모양을 닮아 이름 붙여진 섬 속의 섬으로, 서빈백사 산호해변과 검멀레 해안, 아기자기한 해안 도로가 매력적입니다.",
        lat: 33.5043,
        lon: 126.9540,
        sourceUrl: "https://ko.wikipedia.org/wiki/우도_(제주시)",
        pageviews30d: 26800
      },
      {
        name: "한라산 국립공원",
        category: "자연·풍경",
        extract: "대한민국 최고봉인 한라산을 중심으로 사계절 다른 생태와 풍경을 품고 있는 천연보호구역이자 제주 자연의 심장입니다.",
        lat: 33.3617,
        lon: 126.5292,
        sourceUrl: "https://ko.wikipedia.org/wiki/한라산",
        pageviews30d: 29100
      },
      {
        name: "동문재래시장",
        category: "로컬·거리",
        extract: "제주시 원도심의 활기를 가장 가까이에서 느낄 수 있는 전통시장으로, 싱싱한 제주 해산물과 감귤 간식, 야시장 먹거리가 가득합니다.",
        lat: 33.5120,
        lon: 126.5282,
        sourceUrl: "https://ko.wikipedia.org/wiki/제주동문재래시장",
        pageviews30d: 14200
      }
    ]
  },

  "경주": {
    destination: "경주",
    country: "대한민국",
    lat: 35.8562,
    lon: 129.2247,
    overview: "신라 천년의 역사가 도시 전역에 살아 숨 쉬는 고도로, 유네스코 세계유산과 감각적인 한옥 골목, 황홀한 야경이 조화를 이룹니다.",
    spots: [
      {
        name: "불국사",
        category: "역사·유적",
        extract: "통일신라 불교 예술의 정수를 담은 유네스코 세계문화유산으로, 다보탑과 석가탑, 청운교와 백운교의 우아한 조형미가 압권입니다.",
        lat: 35.7898,
        lon: 129.3320,
        sourceUrl: "https://ko.wikipedia.org/wiki/불국사",
        pageviews30d: 35600
      },
      {
        name: "대릉원",
        category: "역사·유적",
        extract: "신라 왕과 귀족들의 거대한 고분군이 부드러운 곡선을 그리며 펼쳐진 공원으로, 천마총 내부 관람과 고분 사이 산책로가 아름답습니다.",
        lat: 35.8384,
        lon: 129.2128,
        sourceUrl: "https://ko.wikipedia.org/wiki/경주_대릉원",
        pageviews30d: 24300
      },
      {
        name: "황리단길",
        category: "로컬·거리",
        extract: "전통 한옥의 멋을 살린 카페와 독립서점, 소품숍, 로컬 맛집이 골목마다 이어져 경주에서 가장 활기찬 감성을 느낄 수 있는 거리입니다.",
        lat: 35.8376,
        lon: 129.2096,
        sourceUrl: "https://ko.wikipedia.org/wiki/황리단길",
        pageviews30d: 21500
      },
      {
        name: "첨성대",
        category: "역사·유적",
        extract: "선덕여왕 시대에 세워진 동양에서 가장 오래된 천문대로, 362개의 화강암이 빚어낸 유려한 곡선이 경주의 상징으로 사랑받습니다.",
        lat: 35.8347,
        lon: 129.2190,
        sourceUrl: "https://ko.wikipedia.org/wiki/첨성대",
        pageviews30d: 29800
      },
      {
        name: "동궁과 월지",
        category: "전망·야경",
        extract: "신라 왕궁의 별궁 터와 연못 유적으로, 해가 진 뒤 누각의 황금빛 조명이 잔잔한 수면에 비치는 반영 야경은 경주 여행의 백미입니다.",
        lat: 35.8348,
        lon: 129.2266,
        sourceUrl: "https://ko.wikipedia.org/wiki/경주_동궁과_월지",
        pageviews30d: 28700
      }
    ]
  },

  "부산": {
    destination: "부산",
    country: "대한민국",
    lat: 35.1796,
    lon: 129.0756,
    overview: "드넓은 동해와 남해가 만나는 해양 도시로, 세련된 해변 마천루와 정겨운 산복도로 마을, 활기찬 시장 문화가 공존합니다.",
    spots: [
      {
        name: "해운대해수욕장",
        category: "자연·풍경",
        extract: "부드러운 백사장과 동백섬 산책로, 초고층 스카이라인이 어우러진 대한민국을 대표하는 해양 관광 명소입니다.",
        lat: 35.1587,
        lon: 129.1604,
        sourceUrl: "https://ko.wikipedia.org/wiki/해운대해수욕장",
        pageviews30d: 31200
      },
      {
        name: "감천문화마을",
        category: "로컬·거리",
        extract: "산자락을 따라 계단식으로 자리 잡은 파스텔톤 집들과 골목 예술 벽화가 어우러져 '한국의 산토리니'로 불리는 명소입니다.",
        lat: 35.0975,
        lon: 129.0106,
        sourceUrl: "https://ko.wikipedia.org/wiki/감천문화마을",
        pageviews30d: 26400
      },
      {
        name: "해동용궁사",
        category: "역사·유적",
        extract: "바닷가 기암절벽 위에 세워져 파도 소리와 함께 장엄한 일출과 바다 풍경을 마주할 수 있는 이색 해안 사찰입니다.",
        lat: 35.1884,
        lon: 129.2233,
        sourceUrl: "https://ko.wikipedia.org/wiki/해동용궁사",
        pageviews30d: 19700
      },
      {
        name: "자갈치시장",
        category: "로컬·거리",
        extract: "부산 특유의 활기찬 항구 정서와 신선한 해산물을 온몸으로 체험할 수 있는 대한민국 최대 규모의 수산시장입니다.",
        lat: 35.0966,
        lon: 129.0306,
        sourceUrl: "https://ko.wikipedia.org/wiki/자갈치시장",
        pageviews30d: 17500
      },
      {
        name: "광안리해수욕장",
        category: "전망·야경",
        extract: "바다를 가로지르는 광안대교의 화려한 야경과 감각적인 오션뷰 카페, 해변 산책로가 어우러져 밤이 더욱 빛나는 곳입니다.",
        lat: 35.1532,
        lon: 129.1189,
        sourceUrl: "https://ko.wikipedia.org/wiki/광안리해수욕장",
        pageviews30d: 25100
      }
    ]
  },

  "여수": {
    destination: "여수",
    country: "대한민국",
    lat: 34.7604,
    lon: 127.6622,
    overview: "365개의 섬과 잔잔한 남해 바다가 감싸 안은 미항으로, 붉은 동백꽃과 해상 케이블카, 낭만적인 밤바다로 사랑받는 도시입니다.",
    spots: [
      {
        name: "오동도",
        category: "자연·풍경",
        extract: "수천 그루의 동백나무와 해안 절벽 산책로가 어우러진 섬으로, 방파제 길을 걸으며 시원한 남해 바닷바람을 만끽할 수 있습니다.",
        lat: 34.7458,
        lon: 127.7669,
        sourceUrl: "https://ko.wikipedia.org/wiki/오동도",
        pageviews30d: 19400
      },
      {
        name: "향일암",
        category: "역사·유적",
        extract: "해를 바라보는 암자라는 이름처럼 기암괴석 절벽 위에서 탁 트인 남해 일출과 수평선을 감상할 수 있는 명찰입니다.",
        lat: 34.5936,
        lon: 127.7525,
        sourceUrl: "https://ko.wikipedia.org/wiki/향일암",
        pageviews30d: 16200
      },
      {
        name: "이순신광장",
        category: "역사·유적",
        extract: "충무공 이순신 장군의 얼이 서린 여수 구도심 중심 광장으로, 실물 크기 거북선과 주변 먹거리 골목이 여행의 즐거움을 더합니다.",
        lat: 34.7399,
        lon: 127.7364,
        sourceUrl: "https://ko.wikipedia.org/wiki/이순신광장",
        pageviews30d: 13800
      },
      {
        name: "여수 해상케이블카",
        category: "전망·야경",
        extract: "돌산공원과 자산공원을 바다 위로 가로지르며 다도해의 섬들과 붉게 물드는 노을을 하늘 위에서 조망하는 대표 체험 명소입니다.",
        lat: 34.7316,
        lon: 127.7478,
        sourceUrl: "https://ko.wikipedia.org/wiki/여수_해상케이블카",
        pageviews30d: 18900
      },
      {
        name: "돌산공원",
        category: "전망·야경",
        extract: "돌산대교의 화려한 조명과 여수 항구 도심의 불빛이 바다 위에 펼쳐지는 '여수 밤바다' 최고의 야경 전망 포인트입니다.",
        lat: 34.7314,
        lon: 127.7435,
        sourceUrl: "https://ko.wikipedia.org/wiki/돌산공원",
        pageviews30d: 14900
      }
    ]
  },

  "교토": {
    destination: "교토",
    country: "일본",
    lat: 35.0116,
    lon: 135.7681,
    overview: "천년 이상 일본의 수도였던 전통의 도시로, 유네스코 세계유산 사찰과 고즈넉한 목조 거리, 사계절 아름다운 정원이 여행자를 사로잡습니다.",
    spots: [
      {
        name: "아라시야마 대나무숲",
        category: "자연·풍경",
        extract: "하늘을 향해 곧게 뻗은 푸른 대나무들이 산책로를 감싸며 바람 소리와 함께 신비로운 고요함을 선사하는 교토 서부 대표 명소입니다.",
        lat: 35.0169,
        lon: 135.6713,
        sourceUrl: "https://ko.wikipedia.org/wiki/아라시야마",
        pageviews30d: 27400
      },
      {
        name: "기요미즈데라",
        category: "역사·유적",
        extract: "절벽 위로 웅장하게 뻗은 목조 본당 무대에서 교토 시내와 단풍·벚꽃 숲을 한눈에 내려다볼 수 있는 유네스코 세계문화유산 사찰입니다.",
        lat: 34.9949,
        lon: 135.7850,
        sourceUrl: "https://ko.wikipedia.org/wiki/기요미즈데라",
        pageviews30d: 31800
      },
      {
        name: "금각사",
        category: "역사·유적",
        extract: "외벽 전체에 금박을 입힌 사리전이 잔잔한 교코치 연못 위에 반사되어 눈부신 황금빛 절경을 이루는 교토의 상징입니다.",
        lat: 35.0394,
        lon: 135.7292,
        sourceUrl: "https://ko.wikipedia.org/wiki/로쿠온지",
        pageviews30d: 26900
      },
      {
        name: "후시미 이나리 신사",
        category: "문화·예술",
        extract: "산기슭을 따라 끝없이 이어지는 수천 개의 붉은 도리이(센본토리이) 터널이 압도적인 시각적 감동을 주는 교토 대표 신사입니다.",
        lat: 34.9671,
        lon: 135.7727,
        sourceUrl: "https://ko.wikipedia.org/wiki/후시미_이나리_신사",
        pageviews30d: 34100
      },
      {
        name: "기온 거리",
        category: "로컬·거리",
        extract: "해 질 녘 은은한 초롱불이 켜지면 전통 목조 찻집과 돌바닥 골목이 옛 교토의 낭만을 그대로 되살려내는 유서 깊은 거리입니다.",
        lat: 35.0037,
        lon: 135.7786,
        sourceUrl: "https://ko.wikipedia.org/wiki/기온_(교토시)",
        pageviews30d: 21300
      }
    ]
  },

  "파리": {
    destination: "파리",
    country: "프랑스",
    lat: 48.8566,
    lon: 2.3522,
    overview: "센강을 중심으로 예술·건축·미식이 도시의 일상에 스며든 유럽 낭만의 수도로, 발길 닿는 골목마다 영화 속 한 장면 같은 풍경이 펼쳐집니다.",
    spots: [
      {
        name: "루브르 박물관",
        category: "문화·예술",
        extract: "모나리자와 밀로의 비너스를 비롯해 인류 예술사의 걸작들이 모인 세계 최대 규모의 박물관이자 유리 피라미드가 빛나는 파리의 심장입니다.",
        lat: 48.8606,
        lon: 2.3376,
        sourceUrl: "https://ko.wikipedia.org/wiki/루브르_박물관",
        pageviews30d: 48200
      },
      {
        name: "노트르담 대성당",
        category: "역사·유적",
        extract: "시테섬 중심에 자리한 프랑스 고딕 건축의 걸작으로, 웅장한 파사드와 장미창이 수백 년 파리의 역사를 증명합니다.",
        lat: 48.8530,
        lon: 2.3499,
        sourceUrl: "https://ko.wikipedia.org/wiki/파리_노트르담_대성당",
        pageviews30d: 39100
      },
      {
        name: "몽마르트르",
        category: "로컬·거리",
        extract: "하얀 사크레쾨르 대성당과 화가들의 광장, 낭만적인 언덕 골목이 예술가들의 자유로운 영혼을 그대로 간직하고 있는 동네입니다.",
        lat: 48.8867,
        lon: 2.3431,
        sourceUrl: "https://ko.wikipedia.org/wiki/몽마르트르",
        pageviews30d: 33700
      },
      {
        name: "에투알 개선문",
        category: "역사·유적",
        extract: "샹젤리제 거리 끝자락에 웅장하게 선 기념물로, 전망대에 오르면 방사형으로 뻗은 12개의 대로와 파리 시내 전경이 한눈에 펼쳐집니다.",
        lat: 48.8738,
        lon: 2.2950,
        sourceUrl: "https://ko.wikipedia.org/wiki/에투알_개선문",
        pageviews30d: 28900
      },
      {
        name: "에펠탑",
        category: "전망·야경",
        extract: "1889년 파리 만국박람회를 기념해 세워진 철탑으로, 밤이 되면 매시 정각 반짝이는 화이트 에펠 조명이 여행의 감동을 완성합니다.",
        lat: 48.8584,
        lon: 2.2945,
        sourceUrl: "https://ko.wikipedia.org/wiki/에펠탑",
        pageviews30d: 61500
      }
    ]
  }
};
