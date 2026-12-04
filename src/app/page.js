import Link from "next/link";
import Image, { getImageProps } from "next/image";
import { ArrowRight } from "lucide-react";
import { ProductCollection } from "../components/product-collection";
import { RoutineGuide } from "../components/routine-guide";
import { prisma } from "../lib/prisma";
import { serializeProduct } from "../lib/products";
import catalog from "../data/products.json";
import { publicStoreProduct } from "../lib/sales-config";
import { isVirtualDatabase } from "../lib/database-mode";
import { getVirtualProducts } from "../lib/virtual-db";
import { storeCheckoutReady } from "../lib/payments";

export const dynamic = "force-dynamic";

const mobileCampaignImage = getImageProps({
  src: "/images/homepage/mb-domestic-serum-routine-mobile.png",
  alt: "",
  width: 1122,
  height: 1402,
  sizes: "(max-width: 496px) calc(100vw - 32px), 464px",
}).props;

export default async function HomePage() {
  let products = [];
  const virtual = isVirtualDatabase();
  const databaseUnavailable = !virtual && !process.env.DATABASE_URL;

  if (virtual) {
    products = (await getVirtualProducts()).filter(({ isActive }) => isActive);
  } else if (databaseUnavailable) {
    products = catalog.map((product) => ({ ...product, purchaseUnavailable: true, price: null }));
  } else {
    try {
      const databaseProducts = await prisma.product.findMany({
        where: { isActive: true },
        orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
        take: 24,
      });
      products = databaseProducts.map(publicStoreProduct);
    } catch (error) {
      console.error("제품 목록을 불러오지 못했습니다.", error);
      products = catalog.map((product) => ({ ...product, purchaseUnavailable: true, price: null }));
    }
  }

  return (
    <>
      <section className="campaign" aria-labelledby="campaign-title">
        <div className="sr-only">
          <h1 id="campaign-title">세안 후, 오늘의 피부에 맞는 한 병</h1>
          <p>국내 판매 세럼 3종 · 30ml / 60ml</p>
        </div>
        <div className="campaign-visual">
          <picture>
            <source media="(max-width: 760px)" srcSet={mobileCampaignImage.srcSet ?? mobileCampaignImage.src}
              sizes={mobileCampaignImage.sizes} width={mobileCampaignImage.width} height={mobileCampaignImage.height} />
            <Image
              src="/images/homepage/mb-domestic-serum-routine.png"
              alt="세안 후 거울 앞에서 볼을 가볍게 두드리는 모습과 마리엔비 RNT, TNA5, NTZ20 세럼"
              fill
              loading="eager"
              fetchPriority="high"
              sizes="(max-width: 1232px) calc(100vw - 32px), 1200px"
            />
          </picture>
        </div>
        <div className="campaign-actions">
          <Link className="button button-dark" href="#products">국내 판매 세럼 3종 보기</Link>
          <Link className="campaign-compare" href="#compare">국내 세럼 성분 비교</Link>
        </div>
      </section>
      <div className="section-shell shop-flow">
        <ProductCollection products={products.map(serializeProduct)} virtual={virtual} checkoutReady={virtual || storeCheckoutReady()}>
          <section className="ingredient-note" aria-labelledby="ingredient-note-title">
            <div>
              <h2 id="ingredient-note-title">전성분 EWG 그린 등급</h2>
              <p className="ingredient-note-source">마리엔비 공식 제품 안내</p>
            </div>
            <div className="ingredient-note-description">
              <p className="ingredient-note-subtitle">민감 피부도 사용 가능한 저자극 포뮬러.</p>
              <p>EWG 기준 1~2등급 ‘그린 등급’ 성분으로만 구성해, 민감 피부도 안심하고 사용할 수 있도록 설계했습니다.</p>
              <a className="text-link" href="https://www.ewg.org/skindeep/understanding_skin_deep_ratings/">EWG 평가 기준 보기</a>
            </div>
          </section>
        </ProductCollection>
      </div>
      <RoutineGuide />

      <section className="brand-note" id="brand">
        <Image
          src="/images/homepage/mb-story-square-20261015.jpg"
          alt=""
          width={720}
          height={720}
          sizes="(max-width: 560px) calc(100vw - 44px), 300px"
          className="brand-story-image brand-lineup-image"
        />
        <div>
          <h2>성분은 분명하게,<br />나의 선택은 편안하게.</h2>
          <p>
            마리엔비는 주요 성분과 함량을 공개하고, 나의 루틴에 맞는 세럼을 직접 고를 수 있도록
            돕는 성분 중심 스킨케어 브랜드입니다. 어떤 성분을 담았는지, 어떻게 시작하는지까지.
            확인한 정보를 바탕으로 한 병의 선택을 돕습니다.
          </p>
          <a
            className="text-link"
            href="https://maryenb.co.kr/pages/brand-story-korean-skincare"
            target="_blank"
            rel="noreferrer"
          >
            브랜드 이야기 더 보기 <ArrowRight size={15} />
          </a>
          <div className="brand-social-links">
            <a href="https://blog.naver.com/maryenb-skincare" target="_blank" rel="noreferrer">
              공식 네이버 블로그
            </a>
            <a href="https://instagram.com/maryenb_official" target="_blank" rel="noreferrer">
              공식 인스타그램
            </a>
          </div>
        </div>
      </section>

      <p className="cosmetic-disclaimer">
        피부 겉모습을 위한 화장품입니다. 개인에 따라 경험은 다를 수 있습니다.
      </p>
    </>
  );
}
