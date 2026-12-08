"use client";

import Image, { getImageProps } from "next/image";
import Link from "next/link";
import { ArrowLeft, ChevronDown, MessageSquare, ShoppingBag } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "./cart-provider";
import { formatPrice } from "../lib/products";
import { familyCode, overseasOnly, purchaseStatus, sizeLabel } from "../lib/product-market";
import { extraUnitPrice, linePrice, MAX_ORDER_QUANTITY } from "../lib/product-price";
import { ProductArt } from "./product-art";
import { QuantitySelector } from "./quantity-selector";
import { apiFetch } from "../lib/client-api";
import { useAuth } from "./auth-provider";
import { ProductReviews } from "./product-reviews";
import { SkinComparison } from "./skin-comparison";
import { productGuides } from "../data/product-guides";
import catalog from "../data/products.json";

const azelaicPair = catalog.filter(({ code }) => code === "ANC5" || code === "ANC10");
const routineImages = {
  RNT: { portrait: "/images/product-detail/rnt-routine.png", landscape: "/images/product-detail/rnt-routine-wide.png" },
  TNA5: { portrait: "/images/product-detail/tna5-routine.png", landscape: "/images/product-detail/tna5-routine-wide.png" },
  NTZ20: { portrait: "/images/product-detail/ntz20-routine-v2.png", landscape: "/images/product-detail/ntz20-routine-wide-v2.png" },
};
const packagingGuides = {
  RNT: { image: "/images/product-detail/rnt-packaging.webp", expiry: "2029년 9월" },
  TNA5: { image: "/images/product-detail/tna5-packaging.webp" },
  NTZ20: { image: "/images/product-detail/ntz20-packaging.webp" },
};
const formulaCampaigns = {
  RNT: {
    "30ml": "/images/product-detail/rnt-30ml-formula.webp",
    "60ml": "/images/product-detail/rnt-60ml-formula.webp",
  },
  TNA5: {
    "30ml": "/images/product-detail/tna5-30ml-formula.webp",
    "60ml": "/images/product-detail/tna5-60ml-formula.webp",
  },
  NTZ20: {
    "30ml": "/images/product-detail/ntz20-30ml-formula.webp",
    "60ml": "/images/product-detail/ntz20-60ml-formula.webp",
  },
};

function SizeOption({ option, selected, checkoutReady }) {
  const price = linePrice(option, 1);
  const status = purchaseStatus(option, checkoutReady);
  const content = <>
    <ProductArt imageUrl={option.galleryUrls?.[0] || option.imageUrl} category={option.category} code={option.code} sizes="44px" />
    <span className="detail-size-info">
      <strong>{sizeLabel(option)}</strong>
      {price != null && <span>1개 {formatPrice(price)}원</span>}
      {status && <small>{status}</small>}
    </span>
  </>;

  return <li>{option.isActive === false
    ? <div className="detail-size-option">{content}</div>
    : <Link className="detail-size-option" href={`/products/${option.slug}`} scroll={false} aria-current={selected ? "page" : undefined}>{content}</Link>}</li>;
}

function SizePriceComparison({ sizes, quantity, checkoutReady }) {
  const prices = sizes.map((option) => {
    const label = sizeLabel(option);
    const volume = Number(label?.match(/^(\d+(?:\.\d+)?)\s*ml$/i)?.[1]);
    const total = linePrice(option, quantity);
    const status = purchaseStatus(option, checkoutReady) ||
      (quantity > option.stock ? `최대 ${option.stock}개 구매 가능` : "");
    return {
      slug: option.slug,
      label,
      total,
      per10ml: total != null && volume > 0 ? Math.round(total * 10 / (volume * quantity)) : null,
      status,
    };
  });

  return <table className="detail-size-comparison">
    <caption>용량별 가격 비교 · {quantity}개 기준</caption>
    <thead>
      <tr>
        <td />
        {prices.map(({ slug, label }) => <th key={slug} scope="col">{label}</th>)}
      </tr>
    </thead>
    <tbody>
      <tr>
        <th scope="row">상품 합계</th>
        {prices.map(({ slug, total, status }) => <td key={slug}>
          {total == null ? "—" : <strong>{formatPrice(total)}원</strong>}
          {status && <small>{status}</small>}
        </td>)}
      </tr>
      <tr>
        <th scope="row">10ml당</th>
        {prices.map(({ slug, per10ml }) => <td key={slug}>{per10ml == null ? "—" : `${formatPrice(per10ml)}원`}</td>)}
      </tr>
    </tbody>
  </table>;
}

export function ProductDetail({ product: initialProduct, sizes, delivery, virtual, checkoutReady, reviewSlug }) {
  const [localProducts, setLocalProducts] = useState(null);
  const [reviewCount, setReviewCount] = useState(null);
  const [routineImageOpen, setRoutineImageOpen] = useState(false);
  const reviewsDialog = useRef(null);
  const reviewsButton = useRef(null);
  const currentSizes = localProducts ? sizes.map((option) => ({
    ...option, ...localProducts.find(({ slug }) => slug === option.slug),
  })) : sizes;
  const product = currentSizes.find(({ slug }) => slug === initialProduct.slug) ?? initialProduct;
  const code = familyCode(product.code);
  const overseas = overseasOnly(product);
  const packaging = packagingGuides[code];
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_PAGES_DEMO !== "true") return;
    apiFetch("/api/products").then((r) => r.ok ? r.json() : null).then(setLocalProducts).catch(() => {});
  }, []);
  const { addItem, items, ready } = useCart();
  const { user, loading } = useAuth();
  const router = useRouter();
  const inCart = items.find((item) => item.slug === product.slug)?.quantity || 0;
  const maxQuantity = Math.min(product.stock, MAX_ORDER_QUANTITY);
  const unavailable = purchaseStatus(product, checkoutReady);
  const canBuy = !overseas && !unavailable;
  const needsLogin = !virtual && !loading && (!user || user.guest);
  const buyLabel = needsLogin ? "로그인 후 구매" : "바로 구매하기";
  const purchaseNote = virtual ? "로그인 없이 가상 주문을 체험할 수 있어요." :
    needsLogin ? "로그인 후 선택한 상품과 수량으로 주문을 계속할 수 있어요." : null;
  function buyNow() {
    const selection = new URLSearchParams({ buy: product.slug, quantity: String(selectedQuantity) });
    router.push(`/checkout?${selection}`);
  }
  const [quantity, setQuantity] = useState(1);
  const selectedQuantity = Math.max(1, Math.min(quantity, maxQuantity));
  const selectedTotal = linePrice(product, selectedQuantity);
  const additionalPrice = extraUnitPrice(product);
  const canAdd = ready && canBuy && inCart + selectedQuantity <= maxQuantity;
  const guide = product.guide;
  const disclosure = guide?.disclosure;
  const azelaic = azelaicPair.some((item) => item.code === code);
  const [added, setAdded] = useState(false);
  function selectQuantity(value) {
    setQuantity(value);
    setAdded(false);
  }
  const gallery = product.galleryUrls?.length
    ? product.galleryUrls
    : [product.imageUrl].filter(Boolean);
  const [imageIndex, setImageIndex] = useState(0);
  const activeImage = gallery[imageIndex] ?? gallery[0];
  const displayedPrice = linePrice(product, 1);
  const routineImage = routineImages[code];
  const landscape = routineImage && getImageProps({
    src: routineImage.landscape,
    alt: "",
    width: 1536,
    height: 1024,
    sizes: "(max-width: 940px) calc(100vw - 72px), 868px",
  }).props;
  const routineSteps = guide?.routineSteps ?? ["세안", "세럼", "보습제"];
  const formulaCampaign = formulaCampaigns[code]?.[sizeLabel(product)];
  const formulaImage = gallery[1] || gallery[0];
  const ranking = guide?.hwahaeRanking;
  const showReviews = virtual || Boolean(reviewSlug);
  const reviewButton = showReviews && <button ref={reviewsButton} className="detail-review-button" type="button"
    aria-controls="reviews" aria-haspopup="dialog" onClick={() => reviewsDialog.current.showModal()}>
    <MessageSquare size={16} aria-hidden="true" />
    구매 후기{reviewCount !== null && ` ${reviewCount}개`}
  </button>;

  return (
    <section className="detail-shell" style={{ "--product-accent": guide?.accent, "--product-wash": guide?.wash }}>
      <Link className="back-link" href="/#products">
        <ArrowLeft size={15} /> 제품 목록
      </Link>
      <div className="detail-layout">
        <div className="detail-gallery">
          <div className="detail-image-stage">
            <ProductArt
              imageUrl={activeImage}
              category={product.category}
              code={code}
              alt={`${product.name} ${sizeLabel(product)} 제품 사진`}
              className="detail-art"
              priority={activeImage === gallery[0]}
              sizes="(max-width: 760px) 85vw, (max-width: 1200px) 50vw, 590px"
            />
          </div>
          {gallery.length > 1 && (
            <div className="detail-thumbnails" aria-label="제품 사진 선택">
              {gallery.map((image, index) => (
                <button
                  className={`detail-thumbnail${activeImage === image ? " is-active" : ""}`}
                  key={image}
                  type="button"
                  aria-label={`${product.name} 사진 ${index + 1}`}
                  aria-pressed={activeImage === image}
                  onClick={() => setImageIndex(index)}
                >
                  <ProductArt
                    imageUrl={image}
                    category={product.category}
                    code={code}
                    alt=""
                    sizes="60px"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="detail-copy">
          <p className="detail-code">{code} · {overseas ? "해외 전용" : "국내 판매"}{!overseas && ` · ${sizeLabel(product)}`}</p>
          <h1>{product.name}</h1>
          <p className="detail-intro">{guide?.headline ?? product.description}</p>
          {guide && <dl className="detail-quick-facts">
            <div><dt>처음 사용</dt><dd>{guide.timing} · {guide.frequency}</dd></div>
            {guide.texture && code !== "NTZ20" && <div><dt>제형</dt><dd>{guide.texture}</dd></div>}
          </dl>}
          {overseas ? <div className="detail-purchase">
            <p className="detail-market-note">이 제품은 해외 전용으로 국내에서 판매하지 않습니다.</p>
            <Link className="button button-dark" href="/#products">국내 판매 세럼 보기</Link>
            {reviewButton}
          </div> : <div className="detail-purchase">
            {currentSizes.length > 1 && <nav className="detail-sizes" aria-label="용량 선택">
              <h2>용량 선택</h2>
              <ul>
                {currentSizes.map((option) => <SizeOption key={option.slug} option={option} selected={option.slug === product.slug} checkoutReady={checkoutReady} />)}
              </ul>
            </nav>}
            {packaging && <div className="detail-expiry">
              {disclosure ? <p>사용기한 · {disclosure.expiry}</p>
                : <p>미개봉 유통기한 · <strong>{packaging.expiry}</strong></p>}
              <a className="text-link" href="#packaging">패키지·사용 기간 보기</a>
              <small>생산 차수에 따라 달라질 수 있습니다.</small>
            </div>}
            <div className="detail-price">
              {displayedPrice != null && <strong>{formatPrice(displayedPrice)}원</strong>}
              {displayedPrice != null && product.compareAtPrice > displayedPrice && <del>{formatPrice(product.compareAtPrice)}원</del>}
              <span className="detail-price-status">{unavailable || (virtual ? "가상 주문 가격 · 재고 있음" : "재고 있음")}</span>
            </div>
            {displayedPrice != null && <fieldset className="detail-bundle-options">
              <legend>수량별 상품 금액</legend>
              <div className="detail-bundle-grid">
                {[1, 2, 3].map((count) => {
                  const total = linePrice(product, count);
                  const regular = product.compareAtPrice * count;
                  return <button type="button" key={count} aria-pressed={canBuy && selectedQuantity === count} disabled={!canBuy || count > maxQuantity || total == null}
                    onClick={() => selectQuantity(count)}>
                    <span>{count}개</span>
                    <strong>{total == null ? "확인 중" : `${formatPrice(total)}원`}</strong>
                    {total != null && regular > total && <small><b>{Math.round(100 * (1 - total / regular))}%</b> <del>{formatPrice(regular)}원</del></small>}
                  </button>;
                })}
              </div>
              {additionalPrice != null && <p className="detail-bundle-note">4개부터 추가 1개당 {formatPrice(additionalPrice)}원</p>}
            </fieldset>}
            {canBuy && <div className="detail-order-selection">
              <div className="detail-quantity">
                <div><span>수량</span>{inCart > 0 && <small>장바구니에 {inCart}개 담겨 있어요</small>}</div>
                <QuantitySelector value={selectedQuantity} onChange={selectQuantity} max={maxQuantity} label={`${product.name} 수량`} />
              </div>
              <div className="detail-selected-total" aria-live="polite">
                <span>상품 합계</span><strong>{formatPrice(selectedTotal)}원</strong>
              </div>
            </div>}
            <div className="detail-actions">
              <button className="button detail-add" type="button" disabled={!canAdd} onClick={() => { if (addItem(product, selectedQuantity)) setAdded(true); }}>
                <ShoppingBag size={17} /> 장바구니 담기
              </button>
              <button className="button button-dark detail-add" type="button" disabled={!canBuy} onClick={buyNow}>{buyLabel}</button>
            </div>
            {canBuy && purchaseNote && <p className="detail-purchase-note">{purchaseNote}</p>}
            {ready && canBuy && !canAdd && <p className="stock-note">이 용량은 장바구니에 최대 {maxQuantity}개까지 담을 수 있어요.</p>}
            {added && <p className="stock-note" role="status">장바구니에 담았습니다. <Link href="/cart">장바구니 보기</Link></p>}
            <div className="detail-purchase-links">
              <span>배송비 {delivery.shipping}</span>
              <a className="text-link" href="#detail-delivery" onClick={() => { document.getElementById("detail-delivery").open = true; }}>배송·교환·반품</a>
              {reviewButton}
            </div>
          </div>}
          {!overseas && currentSizes.length > 1 && <SizePriceComparison sizes={currentSizes} quantity={selectedQuantity} checkoutReady={checkoutReady} />}
          {guide && <nav className="detail-shortcuts" aria-label="상품 상세 바로가기">
            <a href="#ingredients">성분</a>
            <a href="#usage">사용법</a>
            {guide.texture && <a href="#texture">제형</a>}
          </nav>}
        </div>
      </div>
      {guide && <section id="ingredients" tabIndex={-1} className="detail-formula" aria-labelledby="detail-formula-heading">
        {formulaCampaign ? <div className="detail-formula-image detail-formula-campaign">
          <Image src={formulaCampaign} alt={`${code} ${sizeLabel(product)} 세럼과 단상자`}
            width={1280} height={960} sizes="(max-width: 640px) calc(100vw - 36px), (max-width: 1192px) 38vw, 448px" />
        </div> : formulaImage && <div className="detail-formula-image">
          <ProductArt imageUrl={formulaImage} category={product.category} code={code}
            alt={`${product.name} ${sizeLabel(product)} 제품 구성`}
            sizes="(max-width: 640px) 88vw, (max-width: 1100px) 38vw, 420px" />
        </div>}
        <div className="detail-formula-copy">
          <h2 id="detail-formula-heading">핵심 성분과 함량</h2>
          <p className="detail-formula-description">{guide.summary}</p>
          <dl className="detail-formula-points" data-product-code={code}>{guide.points.map(([amount, ingredient]) => <div key={ingredient}>
            <dt>{ingredient.replace(" · IU/g", "")}</dt>
            <dd>{amount === "CICA" ? "함유" : amount}{ingredient.endsWith("IU/g") && <span>IU/g</span>}</dd>
          </div>)}</dl>
          {guide.formulaNote && <p className="detail-source-note">{guide.formulaNote}</p>}
          {guide.labelNote && <p className="detail-source-note">{guide.labelNote}</p>}
          {guide.faq && <details className="detail-ingredient-faq">
            <summary>{guide.faq[0]}</summary>
            <p>{guide.faq[1]}</p>
          </details>}
        </div>
      </section>}
      <div className="detail-editorial-layout">
        <div className="detail-editorial">
          {guide && <section className="detail-chapter" id="usage" tabIndex={-1}>
            <h2>사용 순서와 주의사항</h2>
            <div className="detail-usage-layout">
              <div className="detail-usage-copy">
                <dl className="routine-facts">
                  <div><dt>사용 시간</dt><dd>{guide.timing}</dd></div>
                  <div><dt>시작 빈도</dt><dd>{guide.frequency}</dd></div>
                </dl>
                {guide.beforeFirstUse && <p className="detail-first-use"><strong>처음 사용 전</strong> {guide.beforeFirstUse}</p>}
                <ol className="detail-routine-steps" role="list" aria-label="사용 순서">
                  {routineSteps.map((step) => <li key={step}>{step}</li>)}
                </ol>
              </div>
              {routineImage && <>
                <button className="detail-routine-toggle" type="button" aria-expanded={routineImageOpen}
                  aria-controls="routine-image" onClick={() => setRoutineImageOpen((open) => !open)}>
                  {routineImageOpen ? "제품 이미지 접기" : "제품 이미지로 보기"}
                  <ChevronDown size={18} aria-hidden="true" />
                </button>
                <figure className="detail-routine-image" id="routine-image" data-expanded={routineImageOpen}>
                  <div className="detail-routine-art" data-product-code={code}>
                    <picture>
                      <source media="(width > 760px)" srcSet={landscape.srcSet ?? landscape.src} sizes={landscape.sizes}
                        width={landscape.width} height={landscape.height} />
                      <Image
                        src={routineImage.portrait}
                        alt={`${code} 30ml 제품과 세안 후 세럼을 바르는 모습`}
                        width={887}
                        height={1774}
                        sizes="(max-width: 436px) calc(100vw - 36px), 400px"
                      />
                    </picture>
                    {code === "RNT" && <span className="rnt-routine-frequency" aria-hidden="true">{guide.timing} · {guide.frequency}</span>}
                    {(code === "TNA5" || code === "NTZ20") && <span className="detail-routine-directions" aria-hidden="true">얼굴 전체에 고르게 펴 바르세요</span>}
                  </div>
                  {sizeLabel(product) === "60ml" && <figcaption>이미지는 30ml 제품이며, 사용법은 60ml에도 동일합니다.</figcaption>}
                </figure>
              </>}
              <div className="detail-usage-notes">
                {guide.usageNotice ? <>
                  <h3>{guide.usageNotice.title}</h3>
                  {guide.usageNotice.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                </> : <p>{guide.tip}</p>}
                <p>{guide.caution}</p>
              </div>
            </div>
          </section>}
          {guide?.texture && <section id="texture" tabIndex={-1} className="detail-chapter texture-chapter">
            <h2>텍스처와 사용감</h2>
            <p>{guide.texture} 세럼</p>
            {guide.textureDescription && <p className="texture-fact">{guide.textureDescription}</p>}
          </section>}
          <section className="detail-chapter">
            <h2>마리엔비 세럼 비교</h2>
            {azelaic && <div className="detail-azelaic">
              <h3>5%와 10%, 어떤 차이가 있나요?</h3>
              <div className="detail-pair">{azelaicPair.map(({ code, slug }) => <div key={code} style={{ "--pair-wash": productGuides[code].wash }}>
                <strong>{code}</strong><span>{productGuides[code].focus}</span>
                {code !== product.code && <Link className="text-link" href={`/products/${slug}`}>상세 보기</Link>}
              </div>)}</div>
              <p>두 제품 모두 {guide.frequency} 시작하세요. 한 제품을 골라 사용하고 피부 반응을 확인하세요.</p>
            </div>}
            <Link className="text-link detail-all-compare" href="/#compare">국내 세럼 비교 보기</Link>
          </section>
          {ranking && <section className="detail-ranking" aria-labelledby="detail-ranking-title">
            <div className="detail-ranking-art" aria-hidden="true">
              <Image src={ranking.image} alt="" fill sizes="(max-width: 560px) 170px, 250px" />
            </div>
            <div className="detail-ranking-copy">
              <h2 id="detail-ranking-title">화해 {ranking.category} <strong>{ranking.rank}위</strong> 달성</h2>
              <ul className="detail-ranking-ingredients" aria-label="주요 성분과 함량">
                {guide.points.map(([amount, ingredient]) => <li key={ingredient}>{ingredient} {amount}</li>)}
              </ul>
              <p>메리엔비 홍보 이미지 기준 · 집계 시점 미표기</p>
            </div>
          </section>}
          <SkinComparison key={code} code={code} />
          {packaging && <section id="packaging" tabIndex={-1} className="detail-chapter detail-packaging" aria-labelledby="detail-packaging-title">
            <h2 id="detail-packaging-title">패키지·사용 기간 안내</h2>
            <Image src={packaging.image} width={1060} height={1484} sizes="(max-width: 680px) calc(100vw - 36px), 620px"
              alt={`${code} 라벨 제거 전후. 용기는 플라스틱, 라벨은 일반 쓰레기로 분리배출합니다. 파라벤·인공 색소·인공 향료 무첨가, 동물실험 반대, 비건 포뮬러 지향. 매일 사용 시 30ml는 약 1개월, 60ml는 약 2개월이며 사용량과 방법에 따라 달라질 수 있습니다.`} />
          </section>}
          <section className="product-faq detail-chapter">
            <h2>{disclosure ? "상품정보제공공시·배송·교환·반품" : overseas ? "전성분과 라벨" : "전성분·배송·교환·반품"}</h2>
            <details>
              <summary>{disclosure ? "상품정보제공공시 및 전성분" : "전성분 및 라벨 표기"}</summary>
              {disclosure ? <dl className="routine-facts">
                <div><dt>제품명</dt><dd>{disclosure.name}</dd></div>
                <div><dt>용량</dt><dd>{disclosure.volume}</dd></div>
                <div><dt>제품 주요 사양</dt><dd>{disclosure.skinType}</dd></div>
                <div><dt>사용기한</dt><dd>{disclosure.expiry}</dd></div>
                <div><dt>사용방법</dt><dd>{disclosure.directions}</dd></div>
                <div><dt>전성분</dt><dd>{guide.fullIngredients}</dd></div>
                <div><dt>제조국</dt><dd>{disclosure.country}</dd></div>
                <div><dt>화장품 제조업자</dt><dd>{disclosure.manufacturer}</dd></div>
                <div><dt>화장품 책임판매업자</dt><dd>{disclosure.responsibleSeller}</dd></div>
                <div><dt>기능성 화장품 여부</dt><dd>{disclosure.functionalStatus}</dd></div>
              </dl> : <>
                <h3>제공 라벨의 주요 성분과 함량</h3>
                <p>{product.ingredients}</p>
                {guide?.fullIngredients && <>
                  <h3>전성분</h3>
                  <p>{guide.fullIngredients}</p>
                </>}
              </>}
              <p>구매 전 실제 제품 포장의 최신 표시를 확인해 주세요.</p>
            </details>
            {!overseas && <details id="detail-delivery">
              <summary>배송·교환·반품</summary>
              <dl className="routine-facts">
                <div><dt>배송비</dt><dd>{delivery.shipping}</dd></div>
                <div><dt>발송 기준</dt><dd>{delivery.dispatch}</dd></div>
                <div><dt>교환·반품</dt><dd>{delivery.returns}</dd></div>
              </dl>
              <Link className="text-link" href="/policies#delivery">배송·교환·반품 정책</Link>
            </details>}
          </section>
        </div>
        {canBuy && <aside className="purchase-summary" aria-label="선택 상품 요약">
          <div className="purchase-summary-total"><span>{sizeLabel(product)} · {selectedQuantity}개 상품 금액</span><strong>{formatPrice(selectedTotal)}원</strong></div>
          <QuantitySelector value={selectedQuantity} onChange={selectQuantity} max={maxQuantity} label="바로 구매 수량" />
          <button className="button button-dark" type="button" onClick={buyNow}>{buyLabel}</button>
        </aside>}
      </div>
      {showReviews && <ProductReviews slug={reviewSlug} productName={product.name} productSlug={product.slug}
        dialogRef={reviewsDialog} openerRef={reviewsButton} onCountChange={setReviewCount} />}
      <div className="detail-guide-navigation"><Link className="text-link" href="/#compare">국내 세럼 성분·사용법 비교하기 →</Link><Link className="text-link" href="/#routine">처음 시작하는 루틴 보기 →</Link></div>
    </section>
  );
}
