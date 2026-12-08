import { localMarketProduct } from "./product-market.js";

const standardReturnTerms = [
  "단순 변심으로 인한 교환·반품은 수령 후 7일 이내 신청할 수 있으며, 왕복 배송비 6,000원은 구매자가 부담합니다.",
  "사용하거나 제품을 훼손해 상품 가치가 현저히 떨어진 경우 단순 변심에 따른 교환·반품이 제한될 수 있습니다.",
  "상품에 하자가 있거나 표시·광고 또는 계약 내용과 다르게 배송된 경우, 수령 후 3개월 이내이면서 그 사실을 알았거나 알 수 있었던 날부터 30일 이내에 신청할 수 있습니다. 이 경우 반환 배송비는 판매자가 부담합니다.",
].join(" ");

export function configuredShippingFee() {
  const value = process.env.SHIPPING_FEE || "";
  const amount = Number(value);
  return /^\d+$/.test(value) && Number.isSafeInteger(amount) && amount < 10_000_000_000 ? amount : null;
}

export function catalogConfirmed() {
  return process.env.SALES_CATALOG_CONFIRMED === "true";
}

export function deliveryTerms(virtual) {
  const fee = virtual ? 0 : configuredShippingFee();
  const published = process.env.SALES_POLICIES_PUBLISHED === "true";

  return {
    shipping: virtual ? "가상 주문 0원" : fee === null ? "확정 후 안내" : fee === 0 ? "무료" : `${fee.toLocaleString("ko-KR")}원`,
    dispatch: virtual ? "실제 발송은 진행되지 않습니다." : (published && process.env.SHIPPING_DISPATCH?.trim()) || "발송 일정 확정 후 안내",
    returns: virtual ? "실제 교환·반품은 진행되지 않습니다."
      : published ? process.env.RETURN_TERMS?.trim() || standardReturnTerms
        : "접수 방법과 비용 확정 후 안내",
  };
}

export function publicStoreProduct(product) {
  return catalogConfirmed() ? localMarketProduct(product) : localMarketProduct({
    ...product, price: null, compareAtPrice: null, ...(product.bundlePrices && { bundlePrices: [] }),
    stock: 0, purchaseUnavailable: true,
  });
}
