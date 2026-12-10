import Link from "next/link";
import { Sun, Moon, Sprout } from "lucide-react";

export function RoutineGuide() {
  return <section className="routine-section" id="routine"><div className="section-shell">
    <h2>루틴은 가볍게, 시작은 천천히.</h2><p className="guide-intro">나에게 필요한 세럼 한 병과 익숙한 기본 케어로 시작하세요.</p>
    <div className="routine-cards">
      <article><Sprout size={25} strokeWidth={1.4} /><h3>처음 쓰는 날</h3><ol><li>귀 뒤나 팔 안쪽에 소량 테스트</li><li>하루 정도 피부 상태 살피기</li><li>새 액티브 세럼은 하나만 시작</li></ol><p>높은 함량이 모든 피부에 더 잘 맞는 것은 아닙니다.</p></article>
      <article><Sun size={25} strokeWidth={1.4} /><h3>아침 루틴</h3><ol><li>세안 후 마른 피부 준비</li><li>아침 사용이 가능한 세럼을 정한 날에만</li><li>보습제로 마무리</li></ol><p>RNT는 저녁에 사용하고, 다른 세럼은 제품별 사용 시간을 확인하세요.</p></article>
      <article><Moon size={25} strokeWidth={1.4} /><h3>저녁 루틴</h3><ol><li>세안 후 마른 피부 준비</li><li>제품별 시작 횟수에 맞춰 세럼 사용</li><li>보습제로 마무리</li></ol><p>RNT는 처음에 주 2회 정도, 저녁에만 소량을 사용하고 피부 반응을 확인하세요. 하루 1회인 세럼을 저녁에 한 번 더 바르지 마세요.</p></article>
    </div>
    <div className="routine-note"><strong>RNT를 고르셨다면</strong><p>임신·수유 중이거나 임신 계획이 있다면 사용하지 마세요. 다음 날 아침을 포함해 매일 아침 SPF 30 이상의 자외선 차단제를 발라 주세요.</p></div>
    <div className="home-faq"><div><h2>세럼 고르기 전에 궁금한 것들</h2><Link className="text-link" href="#compare">성분·사용법 비교로 돌아가기 →</Link></div><div>
      <details>
        <summary>세 가지 중에 제 피부 고민에는 뭐가 맞을까요?</summary>
        <p>잔주름·피부결에는 RNT, 고르지 않은 피부톤·잡티에는 TNA5, 번들거림·모공에는 NTZ20의 성분과 사용법을 살펴보세요.</p>
      </details>
      <details>
        <summary>지금 쓰는 스킨케어에 이 세럼을 추가해도 되나요?</summary>
        <p>평소 쓰던 세안제와 보습제 사이에 새 세럼을 한 가지씩 추가해 보세요. 이미 레티놀이나 각질 관리 제품을 쓰고 있다면 세럼을 추가하기 전에 제품별 사용 시간과 주의사항을 확인해 주세요.</p>
      </details>
      <details>
        <summary>처음 써보는데 30ml와 60ml 중 뭘 사는 게 좋을까요?</summary>
        <p>처음이라면 30ml로 시작해 피부에 잘 맞는지 살펴보세요. 이미 꾸준히 쓰는 세럼이라면 60ml도 고려해 보세요. 상품 카드에서 두 용량의 가격을 비교할 수 있습니다.</p>
      </details>
      <details>
        <summary>어떻게 가격 부담을 낮췄나요?</summary>
        <p>마리앤비는 유료 광고를 최소화하고, 아낀 비용을 제품의 성분에 투자합니다. 덕분에 성분을 충분히 담으면서도 부담 없는 가격으로 제품을 선보일 수 있습니다.</p>
      </details>
    </div></div>
  </div></section>;
}
