import { notFound } from "next/navigation";
import { SerumCombination } from "../../../components/serum-combination";
import catalog from "../../../data/products.json";
import { serumPairs } from "../../../data/serum-pairs";
import { isVirtualDatabase } from "../../../lib/database-mode";
import { storeCheckoutReady } from "../../../lib/payments";
import { prisma } from "../../../lib/prisma";
import { familyCode } from "../../../lib/product-market";
import { serializeProduct } from "../../../lib/products";
import { deliveryTerms, publicStoreProduct } from "../../../lib/sales-config";
import { getVirtualProducts } from "../../../lib/virtual-db";

export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return serumPairs.map(({ slug }) => ({ slug }));
}

export default async function CombinationPage({ params }) {
  const { slug } = await params;
  const pair = serumPairs.find((item) => item.slug === slug);
  if (!pair) notFound();

  const virtual = isVirtualDatabase();
  const entries = catalog.filter(({ code }) => pair.codes.includes(familyCode(code)));
  let products = entries.map((product) => ({ ...product, purchaseUnavailable: true, price: null, compareAtPrice: null, stock: 0 }));
  if (virtual) {
    products = (await getVirtualProducts()).filter(({ isActive }) => isActive);
  } else if (process.env.DATABASE_URL) {
    try {
      products = (await prisma.product.findMany({
        where: { code: { in: entries.map(({ code }) => code) }, isActive: true },
      })).map(publicStoreProduct);
    } catch (error) {
      console.error("조합 상품 정보를 불러오지 못했습니다.", error);
    }
  }

  const groups = pair.codes.map((code) => ({
    code,
    options: entries.filter((entry) => familyCode(entry.code) === code)
      .map((entry) => products.find((product) => product.slug === entry.slug))
      .filter(Boolean).map(serializeProduct),
  }));
  if (groups.some(({ options }) => options.length === 0)) notFound();

  return <SerumCombination pair={pair} groups={groups} virtual={virtual}
    delivery={deliveryTerms(virtual)} checkoutReady={virtual || storeCheckoutReady()} />;
}
