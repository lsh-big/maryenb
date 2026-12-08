export const serumRoutineIntro = "한 제품부터 시작하고, 피부가 편안하면 서로 다른 날에 한 가지씩 써 보세요.";
export const serumRoutineReminders = [
  "세럼을 쉬는 날에는 아침과 저녁 모두 세안 후 보습제로 마무리하세요.",
  "따갑거나 붉어지면 세럼 사용을 멈추고 피부 상태를 확인하세요.",
];

export const serumPairs = [
  {
    slug: "tna5-ntz20",
    title: "피부톤·잡티와 유분·모공",
    codes: ["TNA5", "NTZ20"],
    routine: {
      image: "/images/guides/tna5-ntz20-am-pm-routine.png",
      days: [
        { code: "TNA5", morning: "세안 → TNA5 소량 → 보습제", evening: "세안 → 보습제" },
        { code: "NTZ20", morning: "세안 → 보습제", evening: "세안 → NTZ20 → 보습제" },
      ],
      notes: [
        "TNA5는 아침 또는 저녁 중 한 번부터 시작하세요.",
        "NTZ20의 저녁 사용 여부와 사용량은 제품 라벨을 확인하세요.",
      ],
    },
  },
  {
    slug: "rnt-tna5",
    title: "잔주름·피부결과 피부톤·잡티",
    codes: ["RNT", "TNA5"],
    routine: {
      image: "/images/guides/rnt-tna5-am-pm-routine.png",
      days: [
        { code: "RNT", morning: "세안 → 보습제", evening: "세안 → RNT 소량 → 보습제" },
        { code: "TNA5", morning: "세안 → TNA5 소량 → 보습제", evening: "세안 → 보습제" },
      ],
      notes: [
        "RNT는 처음에 주 2회 정도, 저녁에만 사용하세요.",
        "RNT를 사용하는 동안 매일 아침 보습제 다음에 SPF 30 이상 자외선 차단제를 충분히 바르세요.",
        "임신·수유 중이거나 임신을 계획 중이라면 RNT를 사용하지 마세요.",
      ],
    },
  },
];
