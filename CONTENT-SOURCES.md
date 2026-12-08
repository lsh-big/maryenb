# 제품 설명 출처 및 편집 기준

2026-11-17 공식 한국어 사이트의 브랜드 소개, 성분 가이드, 비교표와 루틴 안내를 확인했습니다. 제품 경로 일부는 직접 열람이 제한되어 관련 공식 성분 가이드로 교차 확인했습니다. 원문을 그대로 복제하지 않고 선택에 필요한 특징과 시작 방법을 요약했습니다.

- 브랜드: https://maryenb.co.kr/pages/brand-story-korean-skincare
- 6종 비교: https://maryenb.co.kr/pages/compare-serums
- VNC15: https://maryenb.co.kr/pages/vitamin-c-guide
- ANC5/ANC10: https://maryenb.co.kr/pages/azelaic-acid-guide
- RNT: https://maryenb.co.kr/pages/retinol-guide
- TNA5: https://maryenb.co.kr/pages/tranexamic-acid-guide
- NTZ20: https://maryenb.co.kr/products/niacinamide-20-serum-1-fl-oz-ntz20
- 루틴: https://maryenb.co.kr/pages/morning-and-evening-routine
- 복수 액티브: https://maryenb.co.kr/pages/multiple-actives-caution

## 정보가 다른 부분

ANC5/ANC10 병풀 추출물은 공식 웹 안내가 1%, 기존 제공 라벨 자료가 0.1%입니다. 기존 라벨 필드는 수정하지 않았고 상세페이지에서 차이를 명시했습니다. 배합 강조 카드에서는 함량 숫자 대신 CICA로 표시합니다. 실제 포장의 최신 표시를 우선 확인하도록 안내합니다.

NTZ20의 기존 라벨 자료는 Zinc 2%로 기록되어 있으나 공식 설명은 Zinc PCA 2%입니다. 배합 강조와 설명에서는 공식 안내에 따라 징크 PCA로 구체적으로 소개하고 기존 라벨 문자열은 유지했습니다.

TNA5와 NTZ20의 국내 30ml·60ml 상품정보제공공시는 운영자가 제공한 공시 이미지 두 장을 기준으로 작성했습니다. 두 제품의 전성분에는 이미지의 ‘녹차추출물’과 ‘검은깨추출물’을 반영했습니다. 사용기한은 개별 제품 표시를 따르며 공시의 개봉 후 권장 기간은 12개월입니다.

## 구현

제품 특징은 `src/data/product-guides.js`에서 관리하며 `serializeProduct`가 최신 내용을 결합합니다. 이미 저장된 가상 재고·가격·주문에 설명이 덮어씌워져 재고가 초기화되는 일을 피합니다. 시연 판매가는 운영자 요청에 따라 기존 설정을 유지하며 공식 판매가나 실측 사용감·임상 결과로 표현하지 않습니다.

RNT의 제형·사용감과 pH 6.5 ± 0.5는 운영자가 제공한 RNT 제품 안내 이미지를 출처로 삼았습니다. 상세페이지 사용법은 제공 이미지의 ‘레티놀 사용 전, 꼭 확인하세요!’ 문구를 적용했습니다. 브랜드의 [RNT 공식 상세](https://maryenb.com/products/retinol-5000-iu-serum-1-fl-oz-rnt)는 주 2~3회 저녁에 시작하라고 안내하며, 임신·수유·임신 계획 중 사용 금지도 명시합니다. pH는 제공 이미지 기준으로 표시합니다.


## 한 병 루틴

`productGuides`의 `concerns` 첫 값은 공식 설명에서 우선 다루는 고민으로, 전체 고민 필터는 같은 배열의 값을 모두 사용합니다. 한 병 루틴은 우선 고민이 맞는 후보를 최대 두 병 보여줍니다. NTZ20은 공식 안내에서 고함량과 적은 횟수로 시작하는 점을 강조하므로 편집 기준으로 액티브 사용 경험이 있는 방문자에게만 후보로 표시합니다. 두 답변으로 후보를 좁히기 어려우면 전체 비교로 이동할 수 있습니다. 이 기준은 피부 적합성 판정이나 제품 농도 순위가 아닙니다.

2026-11-18 아래 30ml 제품 페이지에서 6종의 전성분을 확인했습니다. 상품 상세에는 전성분과 제공 라벨의 주요 성분·함량을 표시하며, 실판매 전 출고 제품 포장의 최신 표기와 대조해야 합니다.

- [VNC15 30ml](https://maryenb.com/products/vitamin-c-15-serum-1-fl-oz-vnc15)
- [ANC5 30ml](https://maryenb.com/products/azelaic-acid-5-serum-1-fl-oz-anc5)
- [ANC10 30ml](https://maryenb.com/products/azelaic-acid-10-serum-1-fl-oz-anc10)
- [RNT 30ml](https://maryenb.com/products/retinol-5000-iu-serum-1-fl-oz-rnt)
- [TNA5 30ml](https://maryenb.com/products/tranexamic-acid-5-serum-1-fl-oz-tna5)
- [NTZ20 30ml](https://maryenb.co.kr/products/niacinamide-20-serum-1-fl-oz-ntz20)
- [ANC5 제형 자료](https://maryenb.com/cdn/shop/files/amazon_ANC5_30ml_09.png?v=1751945378)
