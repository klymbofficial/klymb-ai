import Link from "next/link";
import { analystOffer } from "@/data/legal";
import { ANALYST_JOIN_PATH, ANALYST_PRICE } from "@/lib/analyst-course";
import { formatINR } from "@/lib/format";

/** Where the free part of Module 1 ends: the first place the fee is named. */
export function AnalystPaywall({ modules }: { modules: number }) {
  return (
    <div className="crs-frame" style={{ marginTop: 32 }}>
      <div className="crs-frame-title">You’ve finished the free part</div>
      <p className="crs-frame-how">
        Unlock the rest of this module and all {modules} modules for {formatINR(ANALYST_PRICE)}, paid once. {analystOffer.promise}
      </p>
      <p style={{ margin: "0 0 8px" }}><strong>What finishing means.</strong> {analystOffer.finishing}</p>
      <p style={{ margin: "12px 0" }}>
        <Link href={ANALYST_JOIN_PATH} className="crs-btn" style={{ textDecoration: "none" }}>Unlock for {formatINR(ANALYST_PRICE)} →</Link>
      </p>
      <p className="crs-frame-cap">{analystOffer.refund} Terms in the <Link href="/refund-policy">refund policy</Link>.</p>
    </div>
  );
}
