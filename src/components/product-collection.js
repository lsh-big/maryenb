"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { concerns, getRoutineCandidates } from "../data/product-guides";
import { serumPairs } from "../data/serum-pairs";
import { DomesticProductCard, ProductCard } from "./product-card";
import { ProductArt } from "./product-art";
import { apiFetch } from "../lib/client-api";
import { familyCode, overseasOnly, sizeLabel } from "../lib/product-market";
import catalog from "../data/products.json";

const comparisonTabs = [
  { id: "all", label: "6종 비교" },
  { id: "niacinamide", label: "나이아신아마이드" },
];
const niacinamideLevels = ["1%", "3%", "20%"];
const families = catalog.filter(({ code }) => familyCode(code) === code);

function Options({ name, label, options, onChange, selection }) {
  return <fieldset className="routine-options">
    <legend>{label}</legend>
    <div>{options.map(({ id, label }) => (
      <label key={id}><input type="radio" name={name} value={id} autoComplete="off" checked={selection === id} onChange={() => onChange(id)} />{label}</label>
    ))}</div>
  </fieldset>;
}

function SerumFacts({ product }) {
  const { guide } = product;
  return <article className="serum-facts" style={{ "--product-wash": guide.wash, "--product-accent": guide.accent }}>
    <p className="serum-code">{product.code}</p>
    <h3>{product.name}</h3>
    <p>{guide.tags.slice(0, 2).join(" · ")}</p>
    <dl>
      <div><dt>주요 성분</dt><dd className="serum-ingredients">
        {guide.points.map(([amount, ingredient], index) => (
          <span key={ingredient}>
            {ingredient === "레티놀 · IU/g" ? "레티놀" : ingredient}
            {amount !== "CICA" && <> <strong className={index === 0 ? "serum-amount" : undefined}>{amount}{ingredient.endsWith("IU/g") && " IU/g"}</strong></>}
          </span>
        ))}
      </dd></div>
      <div><dt>사용 시간</dt><dd>{guide.timing}</dd></div>
      <div><dt>시작 빈도</dt><dd>{guide.frequency}</dd></div>
      <div><dt>판매 지역</dt><dd>{overseasOnly(product) ? "해외 전용 · 국내 판매 제외" : "국내 판매"}</dd></div>
      {!overseasOnly(product) && <div><dt>용량</dt><dd>{product.sizeLabels.join(" / ")}</dd></div>}
    </dl>
    <Link className="text-link" href={`/products/${product.slug}`} aria-label={`${product.code} 상세 보기`}>상세 보기</Link>
  </article>;
}

function SerumCandidate({ product, sharedRoutine }) {
  const { guide } = product;
  const summary = guide.summary.split(". ")[0].replace(/\.$/, "") + ".";
  return <article className="serum-facts serum-candidate"
    style={{ "--product-wash": guide.wash, "--product-accent": guide.accent }}>
    <div className="candidate-overview">
      <ProductArt imageUrl={product.imageUrl} category={product.category} code={product.code} sizes="96px" />
      <div>
        <span className="serum-code">{product.code}</span>
        <h3>{product.name}</h3>
        <p className="candidate-focus">{guide.focus}</p>
      </div>
    </div>
    <p className="candidate-reason">{summary}</p>
    {!sharedRoutine && <p className="candidate-usage">{guide.timing} · {guide.frequency}</p>}
    <div className="candidate-action">
      <strong>{product.sizeLabels.join(" / ")}</strong>
      <Link className="button button-dark" href={`/products/${product.slug}`} aria-label={`${product.code} 상세 보기`}>상세 보기</Link>
    </div>
  </article>;
}

export function ProductCollection({ products, virtual, checkoutReady }) {
  const [filter, setFilter] = useState("all");
  const [comparisonTab, setComparisonTab] = useState("all");
  const [niacinamideLevel, setNiacinamideLevel] = useState("1%");
  const [concern, setConcern] = useState("");

  function moveComparisonTab(event) {
    const index = comparisonTabs.findIndex(({ id }) => id === comparisonTab);
    const last = comparisonTabs.length - 1;
    const nextIndex = {
      ArrowLeft: (index + last) % comparisonTabs.length,
      ArrowRight: (index + 1) % comparisonTabs.length,
      Home: 0,
      End: last,
    }[event.key];
    if (nextIndex === undefined) return;
    event.preventDefault();
    const next = comparisonTabs[nextIndex].id;
    setComparisonTab(next);
    event.currentTarget.querySelector(`#compare-tab-${next}`)?.focus();
  }
  const [inventory, setInventory] = useState(null);

  useEffect(() => {
    if (process.env.NEXT_PUBLIC_PAGES_DEMO !== "true") return;
    apiFetch("/api/products").then((r) => r.ok ? r.json() : null).then(setInventory).catch(() => {});
  }, []);

  const currentProducts = inventory ? products.flatMap((product) => {
    const current = inventory.find((p) => p.slug === product.slug);
    return current ? [{ ...product, ...current }] : [];
  }) : products;
  const lineup = families.flatMap(({ code }) => {
    const sizes = catalog.filter((entry) => familyCode(entry.code) === code).map((entry) => ({
      slug: entry.slug, label: sizeLabel(entry), product: currentProducts.find(({ slug }) => slug === entry.slug),
    }));
    const firstSize = sizes.find(({ product }) => product)?.product;
    return firstSize ? [{ ...firstSize, code, sizes, sizeLabels: sizes.map(({ label }) => label) }] : [];
  });
  const guided = lineup.filter((p) => p.guide);
  const domesticGuides = guided.filter((product) => !overseasOnly(product));
  const domestic = domesticGuides.filter(({ guide }) => filter === "all" || guide.concerns.includes(filter));
  const domesticByCode = new Map(domesticGuides.map((product) => [product.code, product]));
  const availablePairs = serumPairs.filter(({ codes }) => codes.every((code) => domesticByCode.has(code)));
  const routineConcerns = concerns.filter(({ id }) => domesticGuides.some(({ guide }) => guide.concerns[0] === id));
  const candidates = getRoutineCandidates(domesticGuides, concern);
  const firstCandidateGuide = candidates[0]?.guide;
  const sharedCandidateRoutine = candidates.length > 1 && candidates.every(({ guide }) =>
    guide.timing === firstCandidateGuide.timing && guide.frequency === firstCandidateGuide.frequency);
  const concernLabel = routineConcerns.find(({ id }) => id === concern)?.label;
  const comparison = [...guided].sort((a, b) => a.code.localeCompare(b.code, "en", { numeric: true }));
  const domesticComparison = comparison.filter((product) => !overseasOnly(product));
  const overseasComparison = comparison.filter(overseasOnly);
  const hasAzelaicSerum = overseasComparison.some(({ code }) => code === "ANC5" || code === "ANC10");
  const matchingNiacinamide = guided.filter(({ guide }) => guide.points.some(
    ([amount, ingredient]) => ingredient === "나이아신아마이드" && amount === niacinamideLevel,
  ));

  return <>
    <section className="products-section" id="products" tabIndex={-1} aria-labelledby="products-title">
      <h2 id="products-title">국내 판매 세럼</h2>
      <p className="market-intro">핵심 성분과 피부 고민을 비교하고 용량을 선택하세요.{virtual && " 표시된 금액은 가상 판매가입니다."}</p>
      <details className="domestic-filters">
        <summary>피부 고민별 보기{filter !== "all" && ` · ${concerns.find(({ id }) => id === filter)?.label}`}</summary>
        <div className="concern-filters" role="group" aria-label="피부 고민별 세럼 보기">
          {concerns.map((item) => <button key={item.id} type="button" aria-pressed={filter === item.id} onClick={() => setFilter(item.id)}>{item.label}</button>)}
        </div>
      </details>
      <p className="sr-only" role="status">국내 {domestic.length}종</p>
      {domestic.length ? <div className="product-grid domestic-grid">{domestic.map((product) => <DomesticProductCard key={product.code} product={product} checkoutReady={checkoutReady} />)}</div>
        : <p className="market-intro">선택한 피부 고민에 해당하는 국내 판매 세럼이 없습니다.</p>}
    </section>

    <section className="one-bottle" id="one-bottle" tabIndex={-1} aria-labelledby="one-bottle-title">
      <h2 id="one-bottle-title">마리엔비의 한 병 루틴</h2>
      <p>피부 고민에 맞춰 국내 판매 세럼을 살펴보세요.</p>
      <Options name="routine-concern" label="가장 신경 쓰이는 피부 고민" options={routineConcerns} selection={concern} onChange={setConcern} />
      <button className="button routine-reset" type="button" onClick={() => setConcern("")}>초기화</button>
      <div className="routine-result-heading" aria-live="polite">
        {concern && (candidates.length
          ? <h3>{concernLabel} 고민에서 살펴볼 세럼 {candidates.length}종</h3>
          : <p>선택한 피부 고민에 해당하는 국내 판매 세럼이 없습니다.</p>)}
      </div>
      {concern && (candidates.length ? <>
        {sharedCandidateRoutine && <p className="candidate-shared-usage">
          <strong>공통 사용 안내</strong> {firstCandidateGuide.timing} · {firstCandidateGuide.frequency}
        </p>}
        <div className="candidate-grid">{candidates.map((p) => <SerumCandidate key={p.slug} product={p} sharedRoutine={sharedCandidateRoutine} />)}</div>
      </> : <a className="text-link" href="#compare">6종 전체 비교하기 →</a>)}
    </section>

    {availablePairs.length > 0 && <section className="serum-pair-section" id="serum-pairs" aria-labelledby="serum-pairs-title">
      <h2 id="serum-pairs-title">피부 고민별 조합 추천</h2>
      <p>고민이 두 가지라면, 각 고민에 맞는 세럼의 성분과 사용법을 비교해 보세요. 새 세럼은 한 번에 하나씩 시작하세요.</p>
      <div className="candidate-grid">
        {availablePairs.map(({ slug, title, codes }) => <article className="serum-facts serum-pair" key={slug}>
          <h3>{title}</h3>
          <ul className="serum-pair-products" role="list">
            {codes.map((code) => {
              const { slug, name, guide, imageUrl, category } = domesticByCode.get(code);
              return <li key={code}>
                <Link className="serum-pair-product" href={`/products/${slug}`}>
                  <ProductArt imageUrl={imageUrl} category={category} code={code}
                    sizes="(max-width: 760px) 45vw, (max-width: 1270px) 23vw, 275px" />
                  <strong>{code} · {name}</strong>
                </Link>
                <span className="serum-pair-timing">{guide.timing}</span>
              </li>;
            })}
          </ul>
          <Link className="text-link" href={`/combinations/${slug}`} aria-label={`${codes.join(" + ")} 조합 자세히 보기`}>
            조합 자세히 보기 →
          </Link>
        </article>)}
      </div>
    </section>}

    <section className="serum-comparison" id="compare" tabIndex={-1} aria-labelledby="compare-title"
      onFocus={(event) => { if (event.target === event.currentTarget) setComparisonTab("all"); }}>
      <h2 id="compare-title">국내·해외 세럼 성분 비교</h2>
      <div className="concern-filters comparison-tabs" role="tablist" aria-label="세럼 비교 방식" onKeyDown={moveComparisonTab}>
        {comparisonTabs.map(({ id, label }) => (
          <button key={id} type="button" role="tab" id={`compare-tab-${id}`} aria-controls={`compare-panel-${id}`}
            aria-selected={comparisonTab === id} tabIndex={comparisonTab === id ? 0 : -1}
            onClick={() => setComparisonTab(id)}>{label}</button>
        ))}
      </div>
      <div role="tabpanel" id="compare-panel-all" aria-labelledby="compare-tab-all" tabIndex={0} hidden={comparisonTab !== "all"}>
        <h3 className="market-compare-title">국내 판매</h3>
        <div className="serum-facts-grid">{domesticComparison.map((p) => <SerumFacts key={p.slug} product={p} />)}</div>
        <section className="overseas-lineup" id="overseas-products" aria-labelledby="overseas-title">
          <h3 id="overseas-title">해외 전용 세럼</h3>
          <p className="market-intro">비타민 C·아젤라익애씨드 세럼의 성분과 함량을 확인할 수 있습니다.</p>
          <div className="serum-facts-grid">{overseasComparison.map((p) => <SerumFacts key={p.slug} product={p} />)}</div>
          {hasAzelaicSerum && <p className="guide-footnote">ANC5·ANC10의 병풀 추출물 함량은 웹 안내와 제공 라벨이 달라 실제 포장의 최신 표시를 확인해 주세요.</p>}
        </section>
      </div>
      <div role="tabpanel" id="compare-panel-niacinamide" aria-labelledby="compare-tab-niacinamide"
        tabIndex={0} hidden={comparisonTab !== "niacinamide"}>
        <p className="comparison-intro">마리엔비 세럼 6종에 담긴 나이아신아마이드 함량을 비교해 보세요.</p>
        <div className="concern-filters comparison-levels" role="group" aria-label="나이아신아마이드 함량">
          {niacinamideLevels.map((level) => (
            <button key={level} type="button" aria-pressed={niacinamideLevel === level}
              onClick={() => setNiacinamideLevel(level)}>{level}</button>
          ))}
        </div>
        <p className="comparison-count" role="status">나이아신아마이드 {niacinamideLevel} · {matchingNiacinamide.length}종</p>
        <div className="product-grid comparison-product-grid">
          {matchingNiacinamide.map((product) => (
            <ProductCard key={product.slug} product={product} ingredientPrefix="주성분 · " detailLabel="제품 보기" />
          ))}
        </div>
      </div>
    </section>
  </>;
}
