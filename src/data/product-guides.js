// Product selection copy paraphrased from MaryenB's official guides, checked 2026-11-17.
// Kept separate from persisted stock/prices so editorial updates never reset inventory.
export const concerns = [
  { id: "all", label: "전체 세럼" },
  { id: "tone", label: "피부톤 · 칙칙함" },
  { id: "redness", label: "붉은기 · 고르지 않은 결" },
  { id: "oil", label: "유분 · 모공" },
  { id: "texture", label: "잔주름 · 피부결" },
];

export const productGuides = {
  VNC15: {
    ingredientsSource: "https://maryenb.com/products/vitamin-c-15-serum-1-fl-oz-vnc15",
    fullIngredients: "정제수, 프로판다이올, 아스코빅애씨드, 1,2-헥산다이올, 알부틴, 나이아신아마이드, 부틸렌글라이콜, 소듐하이드록사이드, 다이소듐이디티에이, 하이드록시에틸셀룰로오스, 에틸헥실글리세린, 병풀추출물, 녹차잎추출물, 약모밀추출물, 귀리추출물, 참깨추출물",
    headline: "칙칙한 날, 비타민C 루틴",
    summary: "칙칙해 보이는 피부와 고르지 않은 피부톤이 고민일 때 살펴보세요. 아스코빅애씨드 형태의 비타민C 15%에 알부틴과 나이아신아마이드를 더했습니다.",
    concerns: ["tone"], tags: ["칙칙함", "피부톤", "비타민C 15%"], accent: "#a94b40", wash: "#fff0e9",
    focus: "아스코빅애씨드 15%", texture: "수분 베이스", timing: "아침 또는 저녁", frequency: "하루 1회, 소량부터",
    points: [["15%", "아스코빅애씨드"], ["1%", "알부틴"], ["1%", "나이아신아마이드"]],
    tip: "아침·저녁 중 한 번을 정해 시작하세요. 바른 뒤 보습제로 마무리하고, 낮에는 자외선 차단제를 사용하세요.",
    caution: "열과 직사광선을 피해 보관하세요. 색 변화만으로 제품 상태를 판단하지 말고, 이상이 걱정되면 사용을 멈춘 뒤 브랜드에 문의하세요.",
    faq: ["비타민C 유도체가 들어 있나요?", "공식 안내의 비타민C는 아스코빅애씨드입니다. 다른 유도체로 바꾸어 설명하거나 pH를 추정하지 않습니다."],
    source: "https://maryenb.co.kr/pages/vitamin-c-guide",
  },
  ANC5: {
    ingredientsSource: "https://maryenb.com/products/azelaic-acid-5-serum-1-fl-oz-anc5",
    fullIngredients: "정제수, 프로필렌글라이콜, 아젤라익애씨드, 프로판다이올, 트로메타민, 1,2-헥산다이올, 폴리솔베이트20, 나이아신아마이드, 부틸렌글라이콜, 소듐하이알루로네이트, 병풀추출물, 판테놀, 녹차잎추출물, 약모밀추출물, 귀리추출물, 참깨추출물",
    headline: "붉은기와 피부결을 살피는 5%",
    summary: "붉은기, 고르지 않아 보이는 피부톤과 피부결이 신경 쓰일 때 비교해 볼 아젤라익애씨드 세럼입니다. 5% 배합에 나이아신아마이드와 병풀 추출물을 함께 담았습니다.",
    concerns: ["redness", "tone"], tags: ["붉은기", "피부결", "아젤라익 5%"], accent: "#ad5077", wash: "#fff0f6",
    focus: "아젤라익애씨드 5%", texture: "가벼운 수분 베이스", timing: "제품 라벨에 따라", frequency: "주 2~3회, 소량부터",
    textureDetails: {
      description: "공식 제품 자료에는 투명한 겔 세럼으로 표기되어 있습니다.",
      source: "https://maryenb.com/cdn/shop/files/amazon_ANC5_30ml_09.png?v=1751945378",
    },
    points: [["5%", "아젤라익애씨드"], ["1%", "나이아신아마이드"], ["CICA", "병풀 추출물"]],
    tip: "세안 후 물기를 닦은 피부에 소량을 바르고 보습제로 마무리하세요. 낮에는 자외선 차단제를 사용하세요.",
    caution: "처음에는 피부의 작은 부위에 시험하고, 눈에 닿지 않도록 하세요. 사용 중 불편함이 느껴지면 중단하세요. 직사광선을 피해 서늘하고 건조한 곳에 보관하세요.",
    labelNote: "병풀 추출물은 공식 웹에서 1%, 기존 제공 라벨 자료에서 0.1%로 표시되어 있습니다. 아래 라벨 정보는 제공 자료를 유지했으며, 실제 제품 포장의 최신 표시를 확인해 주세요.",
    faq: ["ANC10과 무엇이 다른가요?", "아젤라익애씨드 함량이 ANC5는 5%, ANC10은 10%입니다. 수치만으로 순함이나 결과의 우열을 판단할 수 없으며 두 제품을 겹쳐 바르는 단계로 안내하지 않습니다."],
    source: "https://maryenb.co.kr/pages/azelaic-acid-guide",
  },
  ANC10: {
    ingredientsSource: "https://maryenb.com/products/azelaic-acid-10-serum-1-fl-oz-anc10",
    fullIngredients: "정제수, 프로필렌글라이콜, 아젤라익애씨드, 트로메타민, 프로판다이올, 1,2-헥산다이올, 폴리솔베이트20, 나이아신아마이드, 부틸렌글라이콜, 소듐하이알루로네이트, 병풀추출물, 판테놀, 녹차잎추출물, 약모밀추출물, 귀리추출물, 참깨추출물",
    headline: "배합을 비교해 고르는 10%",
    summary: "아젤라익애씨드 10%를 중심으로 붉은기와 고르지 않은 피부톤·피부결 고민을 살펴보는 세럼입니다. 함량뿐 아니라 기존 루틴과 사용법을 함께 비교해 보세요.",
    concerns: ["redness", "tone"], tags: ["붉은기", "피부톤", "아젤라익 10%"], accent: "#9c3b67", wash: "#faeaf2",
    focus: "아젤라익애씨드 10%", texture: "가벼운 수분 베이스", timing: "제품 라벨에 따라", frequency: "주 2~3회, 소량부터",
    points: [["10%", "아젤라익애씨드"], ["1%", "나이아신아마이드"], ["CICA", "병풀 추출물"]],
    tip: "ANC5보다 높은 함량이지만 더 좋은 결과를 보장하는 뜻은 아닙니다. 두 제품을 동시에 시작하지 말고 하나를 선택하세요.",
    caution: "사용 전 소량 테스트를 하고 눈 주위는 피하세요. 불편함이 느껴지면 사용을 멈추세요.",
    labelNote: "공식 웹의 병풀 추출물 1%와 기존 제공 라벨 자료의 0.1%가 서로 다릅니다. 아래 표기는 제공 라벨 기준이며, 구매 전 실제 제품 포장의 최신 표시를 확인해 주세요.",
    faq: ["ANC5를 쓴 뒤 ANC10을 덧바르나요?", "두 제품은 서로 다른 세럼입니다. 함께 쌓아 바르거나 반드시 순서대로 바꾸는 루틴으로 안내하지 않습니다."],
    source: "https://maryenb.co.kr/pages/azelaic-acid-guide",
  },
  RNT: {
    ingredientsSource: "https://maryenb.com/products/retinol-5000-iu-serum-1-fl-oz-rnt",
    fullIngredients: "정제수, 프로판다이올, 폴리솔베이트20, 1,2-헥산다이올, 나이아신아마이드, 트라넥사믹애씨드, 소듐하이알루로네이트, 레티놀, 다이소듐이디티에이, 토코페릴아세테이트, 에틸헥실글리세린, BHT, BHA",
    headline: "저녁에 시작하는 피부결 루틴",
    summary: "잔주름과 거칠어 보이는 피부결이 고민일 때 살펴볼 저녁용 세럼입니다. 레티놀 5000 IU/g에 나이아신아마이드와 트라넥사믹애씨드를 함께 배합했습니다.",
    concerns: ["texture"], tags: ["잔주름", "피부결", "저녁 전용"], accent: "#81518c", wash: "#f5edf9",
    focus: "레티놀 5000 IU/g", timing: "저녁에만", frequency: "주 2~3일 밤부터",
    points: [["5000", "레티놀 · IU/g"], ["1%", "나이아신아마이드"], ["1%", "트라넥사믹애씨드"]],
    tip: "저녁에 소량으로 시작하고 보습제로 마무리하세요. 다음 날 아침을 포함해 매일 자외선 차단제를 사용하세요.",
    caution: "임신·수유 중이거나 임신을 계획 중이라면 사용하지 마세요. 아침에는 사용하지 않으며, 5000 IU/g을 임의의 퍼센트로 환산하지 않습니다.",
    faq: ["처음부터 매일 밤 사용해도 되나요?", "공식 시작 안내는 주 2~3일 저녁입니다. 피부가 편안한지 먼저 확인하고, 따갑거나 붉어지면 횟수를 늘리지 말고 사용을 멈추세요."],
    source: "https://maryenb.co.kr/pages/retinol-guide",
  },
  TNA5: {
    ingredientsSource: "https://maryenb.com/products/tranexamic-acid-5-serum-1-fl-oz-tna5",
    fullIngredients: "정제수, 트라넥사믹애씨드, 글리세레스-26, 베타인, 나이아신아마이드, 1,2-헥산다이올, 프로판다이올, 알부틴, 소듐하이알루로네이트, 잔탄검, 알란토인, 에틸헥실글리세린, 시트릭애씨드, 알로에베라잎추출물, 부틸렌글라이콜, 말토덱스트린, 녹차잎추출물, 약모밀추출물, 귀리추출물, 참깨추출물",
    headline: "고르지 않은 톤을 위한 한 병",
    summary: "잡티와 칙칙해 보이는 피부톤이 신경 쓰일 때 살펴보세요. 트라넥사믹애씨드 5%와 나이아신아마이드 3%, 알부틴 2%의 조합이 특징입니다.",
    concerns: ["tone"], tags: ["피부톤", "잡티 고민", "트라넥사믹 5%"], accent: "#527ba6", wash: "#edf5fd",
    focus: "트라넥사믹애씨드 5%", texture: "가벼운 수분 베이스", timing: "아침 또는 저녁", frequency: "하루 1회부터",
    points: [["5%", "트라넥사믹애씨드"], ["3%", "나이아신아마이드"], ["2%", "베타 알부틴"]],
    hwahaeRanking: {
      category: "브라이트닝 세럼",
      rank: 26,
      image: "/images/homepage/mb-card-tna5-20261015.png",
    },
    tip: "새 세럼은 이 제품 하나부터 시작하고 익숙한 보습제와 함께 사용하세요. 낮에는 자외선 차단제를 챙기세요.",
    caution: "NTZ20·RNT와 겹치는 성분이 있지만 세 제품을 함께 써야 한다는 뜻은 아닙니다. 서로 다른 병의 함량을 더해 계산하지 마세요.",
    faq: ["NTZ20에도 같은 성분이 있던데 무엇이 다른가요?", "TNA5는 트라넥사믹애씨드 5% 중심, NTZ20은 나이아신아마이드 20% 중심의 다른 배합입니다. 피부톤 고민과 유분·모공 고민 중 우선 살펴볼 부분으로 비교하세요."],
    source: "https://maryenb.co.kr/pages/tranexamic-acid-guide",
  },
  NTZ20: {
    ingredientsSource: "https://maryenb.co.kr/products/niacinamide-20-serum-1-fl-oz-ntz20",
    fullIngredients: "정제수, 나이아신아마이드, 프로판다이올, 글리세린, 1,2-헥산다이올, 징크피씨에이, 트라넥사믹애씨드, 알로에베라잎추출물, 하이드록시에틸셀룰로오스, 알란토인, 에틸헥실글리세린, 카페인, 부틸렌글라이콜, 말토덱스트린, 알부틴, 소듐하이알루로네이트, 녹차잎추출물, 약모밀추출물, 귀리추출물, 참깨추출물",
    headline: "유분·모공 고민 · 가벼운 수분 제형",
    summary: "번들거림과 눈에 띄는 모공이 신경 쓰일 때 살펴볼 세럼입니다. 나이아신아마이드 20%에 징크 PCA 2%, 트라넥사믹애씨드 2%를 더한 배합입니다.",
    concerns: ["oil", "tone"], tags: ["번들거림", "모공 고민", "나이아신 20%"], accent: "#388982", wash: "#eaf7f4",
    focus: "나이아신아마이드 20%", texture: "가벼운 수분 베이스", timing: "제품 라벨에 따라", frequency: "하루 1회 또는 주 2~3회부터",
    points: [["20%", "나이아신아마이드"], ["2%", "징크 PCA"], ["2%", "트라넥사믹애씨드"]],
    routineSteps: ["세안 후 마른 피부", "세럼 1~2펌프", "보습제", "낮에는 자외선 차단제"],
    beforeFirstUse: "귀 뒤나 팔 안쪽에 소량을 바르고 하루 정도 피부 반응을 살펴보세요. 불편함이 계속되면 사용을 중단하고 전문가와 상담하세요.",
    hwahaeRanking: {
      category: "모공 세럼",
      rank: 30,
      image: "/images/homepage/mb-card-ntz20-20261015.png",
    },
    tip: "나이아신아마이드 함량이 높은 제품입니다. 적은 양과 적은 횟수로 시작하고 피부가 편안할 때만 조절하세요.",
    caution: "공식 설명의 징크 PCA는 아연염 성분입니다. 피부가 불편하면 사용을 멈추고, 다른 새 액티브 세럼을 동시에 시작하지 마세요.",
    faq: ["피부톤 고민에도 비교할 수 있나요?", "공식 안내에서는 유분·모공을 주요 대상으로, 고르지 않은 피부톤도 함께 소개합니다. 원하는 결과를 보장하는 의미는 아닙니다."],
    source: "https://maryenb.co.kr/products/niacinamide-20-serum-1-fl-oz-ntz20",
  },
};

// The first concern is the guide's primary use case. Secondary concerns remain
// available in the catalog filter without displacing primary routine candidates.
export function getRoutineCandidates(products, concern) {
  if (!concern) return [];
  return products
    .filter(({ guide }) => guide.concerns[0] === concern)
    .slice(0, 2);
}
