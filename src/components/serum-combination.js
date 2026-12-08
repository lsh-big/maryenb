"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ShoppingBag } from "lucide-react";
import { useEffect, useState } from "react";
import { apiFetch } from "../lib/client-api";
import { purchaseStatus, sizeLabel } from "../lib/product-market";
import { linePrice, MAX_ORDER_QUANTITY } from "../lib/product-price";
import { formatPrice } from "../lib/products";
import { useCart } from "./cart-provider";
import { ProductArt } from "./product-art";
import { serumRoutineIntro, serumRoutineReminders } from "../data/serum-pairs";

export function SerumCombination({ pair, groups, delivery, virtual, checkoutReady }) {
  const { addItems, items, ready } = useCart();
  const [selection, setSelection] = useState({});
  const [inventory, setInventory] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (process.env.NEXT_PUBLIC_PAGES_DEMO !== "true") return;
    apiFetch("/api/products").then((response) => response.ok ? response.json() : null)
      .then(setInventory).catch(() => {});
  }, []);

  const selections = groups.map(({ code, options }) => {
    const currentOptions = inventory ? options.map((option) => {
      const current = inventory.find(({ slug }) => slug === option.slug);
      return current ? { ...option, ...current } : { ...option, purchaseUnavailable: true, price: null, stock: 0 };
    }) : options;
    const product = currentOptions.find(({ slug }) => slug === selection[code])
      ?? currentOptions.find((option) => !purchaseStatus(option, checkoutReady)) ?? currentOptions[0];
    const inCart = items.find(({ slug }) => slug === product.slug)?.quantity ?? 0;
    const price = linePrice(product, inCart + 1);
    const previousPrice = inCart ? linePrice(product, inCart) : 0;
    const addedPrice = price == null || previousPrice == null ? null : price - previousPrice;
    const status = purchaseStatus(product, checkoutReady)
      || (inCart >= Math.min(product.stock, MAX_ORDER_QUANTITY) ? "장바구니 수량 한도" : "");
    return { code, options: currentOptions, product, addedPrice, status, inCart };
  });
  const subtotal = selections.every(({ addedPrice }) => addedPrice != null)
    ? selections.reduce((sum, { addedPrice }) => sum + addedPrice, 0) : null;
  const canAdd = ready && subtotal != null && selections.every(({ status }) => !status);

  function addCombination() {
    setMessage(addItems(selections.map(({ product }) => ({ product, quantity: 1 }))) ? "added" : "failed");
  }

  return <div className="detail-shell combination-detail">
    <Link className="back-link" href="/#serum-pairs"><ArrowLeft size={15} /> 조합 추천 목록</Link>
    <header className="combination-heading">
      <p>{pair.codes.join(" + ")}</p>
      <h1>{pair.title} 조합</h1>
    </header>

    <div className="combination-layout">
      <section aria-labelledby="combination-products">
        <h2 id="combination-products">구성 제품과 용량</h2>
        <div className="combination-products">
          {selections.map(({ code, options, product }) => <article className="combination-product" key={code}
            style={{ "--product-accent": product.guide.accent, "--product-wash": product.guide.wash }}>
            <ProductArt imageUrl={product.imageUrl} code={code} category={product.category} alt={`${code} ${sizeLabel(product)} 제품 사진`}
              sizes="(max-width: 760px) 45vw, 320px" />
            <div className="combination-product-copy">
              <h3>{product.name}</h3>
              <p>{product.guide.tags.slice(0, 2).join(" · ")}</p>
              <fieldset>
                <legend>용량 선택</legend>
                <div className="combination-options">
                  {options.map((option) => {
                    const price = linePrice(option, 1);
                    const status = purchaseStatus(option, checkoutReady);
                    return <label key={option.slug}>
                      <input type="radio" name={`size-${code}`} value={option.slug} checked={product.slug === option.slug}
                        onChange={() => { setSelection((sizes) => ({ ...sizes, [code]: option.slug })); setMessage(""); }} />
                      <span>{sizeLabel(option)}{price != null && <small>{formatPrice(price)}원</small>}{status && <small>{status}</small>}</span>
                    </label>;
                  })}
                </div>
              </fieldset>
              <Link className="text-link" href={`/products/${product.slug}`} aria-label={`${code} ${sizeLabel(product)} 상세 보기`}>제품 상세 보기 →</Link>
            </div>
          </article>)}
        </div>

        <section className="combination-comparison" aria-labelledby="combination-comparison">
          <h2 id="combination-comparison">성분과 사용법 비교</h2>
          <div className="combination-products">
            {selections.map(({ code, product: { guide } }) => <article className="serum-facts" key={code}
              style={{ "--product-accent": guide.accent, "--product-wash": guide.wash }}>
              <h3 className="serum-code">{code}</h3>
              <dl>
                <div><dt>주성분</dt><dd>{guide.focus}</dd></div>
                <div><dt>그 외 주요 성분</dt><dd>{guide.points.slice(1).map(([amount, ingredient]) => `${ingredient} ${amount}`).join(" · ")}</dd></div>
                <div><dt>사용 시간</dt><dd>{guide.timing}</dd></div>
                <div><dt>시작 빈도</dt><dd>{guide.frequency}</dd></div>
              </dl>
            </article>)}
          </div>
          <p>새 세럼은 한 번에 하나씩 시작하세요. 제품별 상세 페이지에서 사용법과 주의사항을 확인할 수 있습니다.</p>
          {pair.codes.includes("RNT") && <p className="combination-retinol"><Link className="text-link"
            href={`/products/${selections.find(({ code }) => code === "RNT").product.slug}#usage`}>RNT 사용 전 주의사항 확인 →</Link></p>}
        </section>

        <section className="combination-routine" aria-labelledby="combination-routine">
          <h2 id="combination-routine">아침·저녁 루틴 예시</h2>
          <Image src={pair.routine.image} alt={`${pair.codes.join(" + ")} 아침·저녁 루틴 요약`}
            width={1620} height={1275} sizes="(max-width: 760px) calc(100vw - 36px), 800px" />
          <a className="text-link" href={pair.routine.image} target="_blank" rel="noreferrer">루틴 이미지 크게 보기</a>
          <details>
            <summary>루틴을 텍스트로 보기</summary>
            <p>{serumRoutineIntro}</p>
            <dl className="routine-facts">
              {pair.routine.days.map(({ code, morning, evening }) => <div key={code}>
                <dt>{code}를 쓰는 날</dt>
                <dd><strong>아침</strong> {morning}<br /><strong>저녁</strong> {evening}</dd>
              </div>)}
            </dl>
            {[...pair.routine.notes, ...serumRoutineReminders].map((note) => <p key={note}>{note}</p>)}
          </details>
        </section>
      </section>

      <aside className="combination-summary" aria-labelledby="combination-order">
        <h2 id="combination-order">선택한 구성</h2>
        <dl>
          {selections.map(({ code, product, addedPrice, status }) => <div key={code}>
            <dt>{code} · {sizeLabel(product)} 1개</dt>
            <dd>{addedPrice != null && `${formatPrice(addedPrice)}원`}{status && <small>{status}</small>}</dd>
          </div>)}
          <div className="combination-subtotal"><dt>상품 합계</dt><dd>{subtotal == null ? "판매가 확인 중" : `${formatPrice(subtotal)}원`}</dd></div>
          <div><dt>배송비</dt><dd>{delivery.shipping}</dd></div>
        </dl>
        {selections.some(({ inCart }) => inCart > 0) && <p>상품 합계에는 장바구니에 담긴 같은 용량의 수량별 가격이 반영됩니다.</p>}
        {virtual && <p>표시된 금액은 가상 판매가입니다.</p>}
        <button type="button" className="button button-dark" disabled={!canAdd} onClick={addCombination}>
          <ShoppingBag size={17} /> 두 제품 장바구니에 담기
        </button>
        <div role="status">
          {message === "added" && <p>두 제품을 담았습니다. <Link className="text-link" href="/cart">장바구니 보기</Link></p>}
          {message === "failed" && <p>장바구니에 담지 못했습니다. 선택한 용량과 재고를 확인해 주세요.</p>}
        </div>
      </aside>
    </div>
  </div>;
}
