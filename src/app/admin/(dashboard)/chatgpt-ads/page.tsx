import Link from "next/link";
import { AddSpend, ImportSpend, RemoveSpend } from "@/components/admin/AdSpendForms";
import { EmptyState } from "@/components/admin/EmptyState";
import { PageTitle } from "@/components/admin/PageTitle";
import { StatTile } from "@/components/admin/StatTile";
import { requireKlymbAdmin } from "@/lib/admin/auth";
import { getAdsData } from "@/lib/admin/chatgpt-ads";
import { AD_OFFERS, AD_WINDOW_DAYS, CHATGPT_CAMPAIGN as CAMPAIGN, isDay, type AdOffer } from "@/lib/chatgpt-ads";
import { buildReport, refundInr, type AdKey, type Totals } from "@/lib/chatgpt-ads-report";
import { todayInIndia } from "@/lib/learn";
import { sdPriceNow } from "@/lib/sd-offer";
import { SUBSCRIPTION_PRICE } from "@/lib/subscription";

const money = (paise: number) => `${paise < 0 ? "−" : ""}₹${(Math.abs(paise) / 100).toLocaleString("en-IN", { minimumFractionDigits: paise % 100 ? 2 : 0, maximumFractionDigits: 2 })}`;
/** As text, so the tiles show the figure at once instead of counting up to it. */
const whole = (n: number) => n.toLocaleString("en-IN");
const rupees = (n: number) => money(n * 100);
const day = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-IN", { timeZone: "UTC", day: "numeric", month: "short" });
const percent = (n: number) => `${n < 0 ? "−" : ""}${Math.abs(n * 100).toFixed(1)}%`;
const adName = (k: AdKey) => k.offer ? `${CAMPAIGN.offers[k.offer].label}${k.ad_id ? ` · ${k.ad_id}` : " · no ad ID"}` : "Unassigned";

const th = "py-2 pr-4 align-bottom font-extrabold";
const td = "py-2.5 pr-4 align-top nums";

/** A figure that needs spend: the number, or the reason there isn't one. */
function why(t: Totals, value: number | null, show: (n: number) => string, none: string) {
  if (value !== null) return show(value);
  if (t.missing.length || t.spend === null) return "Needs spend";
  return none;
}
const cost = (t: Totals) => why(t, t.costPerCustomer, money, "No customers");
const back = (t: Totals) => why(t, t.returnAfterSpend, money, "Needs INR value");
const roi = (t: Totals) => why(t, t.roi, percent, "No spend");
const roas = (t: Totals) => why(t, t.roas, (n) => `${n.toFixed(2)}x`, "No spend");

function Spend({ t }: { t: Totals }) {
  return (
    <>
      {t.spend === null ? "Not entered" : money(t.spend)}
      {t.missing.length > 0 && <span className="block text-xs font-semibold text-error">Missing {t.missing.map(day).join(", ")}</span>}
    </>
  );
}

function Refunds({ t }: { t: Totals }) {
  const parts = [t.fullRefunds && `${t.fullRefunds} full`, t.partialRefunds && `${t.partialRefunds} partial`].filter(Boolean).join(", ");
  return <>{money(t.refunds)}{parts && <span className="block text-xs text-muted">{parts}</span>}</>;
}

function Section({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="display text-2xl">{title}</h2>
      {note && <p className="mt-1 max-w-3xl text-sm text-muted">{note}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

/** What the two ChatGPT ads brought in and what they cost. Read-only towards ChatGPT Ads: nothing here can start or change an ad. For the Klymb account only: other admins go back to the overview. */
export default async function ChatgptAdsPage({ searchParams }: { searchParams: Promise<{ from?: string; to?: string }> }) {
  await requireKlymbAdmin();
  const today = todayInIndia();
  const asked = await searchParams;
  // From the first campaign day until today, so a sale made after the last ad day still shows.
  const start = { from: CAMPAIGN.from, to: today > CAMPAIGN.to ? today : CAMPAIGN.to };
  const valid = isDay(asked.from) && isDay(asked.to) && asked.from <= asked.to && Date.parse(asked.to) - Date.parse(asked.from) <= 366 * 864e5;
  const { from, to } = valid ? { from: asked.from!, to: asked.to! } : start;
  const badRange = !valid && !!(asked.from || asked.to);
  const data = await getAdsData(from, to);

  const title = (
    <PageTitle
      eyebrow="Ads"
      title="ChatGPT Ads"
      intro="Visits, registrations and verified payments from the System Design and All-Access ads. All dates are in India time."
    />
  );
  if (!data) return <>{title}<EmptyState title="Could not load" body="The database could not be read. If migration 0139 has not run here, run it first." /></>;

  const report = buildReport(data, { from, to, today });
  const { total, unassigned, others } = report;
  const pagePrice: Record<AdOffer, number> = { "system-design": sdPriceNow(), subscription: SUBSCRIPTION_PRICE };
  const wrongPrice = AD_OFFERS.filter((o) => pagePrice[o] !== CAMPAIGN.offers[o].adPrice);
  const known = report.ads.map((a) => ({ offer: a.offer!, adId: a.adId! }));
  const sales = data.payments.filter((p) => p.from_ad);
  const rows: { key: string; name: string; detail: string; t: Totals; noSpend?: boolean }[] = [
    ...report.ads.map((a) => ({ key: a.key, name: CAMPAIGN.offers[a.offer!].label, detail: a.adId!, t: a })),
    ...(unassigned.visitors || unassigned.registrations || unassigned.payments ? [{ key: "none", name: "Unassigned", detail: "Ad ID or offer tag missing", t: unassigned, noSpend: true }] : []),
  ];

  return (
    <>
      {title}

      <form className="mb-6 flex flex-wrap items-end gap-3" action="/admin/chatgpt-ads">
        <label className="flex flex-col gap-1 text-xs font-bold">From<input type="date" name="from" required defaultValue={from} className="rounded-md border border-line/50 bg-paper px-3 py-2 text-sm font-normal" /></label>
        <label className="flex flex-col gap-1 text-xs font-bold">To<input type="date" name="to" required defaultValue={to} className="rounded-md border border-line/50 bg-paper px-3 py-2 text-sm font-normal" /></label>
        <button type="submit" className="bg-ink px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-paper">Show</button>
        <Link href="/admin/chatgpt-ads" className="py-2 text-xs font-bold underline underline-offset-4">Campaign so far</Link>
      </form>
      {badRange && <p role="alert" className="mb-4 text-sm font-semibold text-error">Those dates don&apos;t work: pick a start on or before the end, at most a year apart. Showing the campaign instead.</p>}

      <div className="mb-6 grid gap-2 text-sm">
        {report.missing.length > 0 && (
          <div role="status" className="border-l-4 border-error bg-paper px-4 py-3">
            <strong>Spend is missing.</strong> Cost per customer, return, ROI and ROAS stay blank until it is entered. Enter 0 for a day an ad cost nothing.
            <ul className="mt-1 list-disc pl-5">
              {report.missing.map((m) => <li key={`${m.day}${m.offer}${m.adId}`}>{day(m.day)}: {CAMPAIGN.offers[m.offer].label}{m.adId ? `, ad ${m.adId}` : ""}</li>)}
            </ul>
          </div>
        )}
        {wrongPrice.map((o) => (
          <p key={o} className="border-l-4 border-line bg-paper px-4 py-3">
            <strong>Price mismatch:</strong> the {CAMPAIGN.offers[o].label} ad says {rupees(CAMPAIGN.offers[o].adPrice)}, but the page and checkout charge {rupees(pagePrice[o])} today.
          </p>
        ))}
        {report.unvalued > 0 && <p className="border-l-4 border-error bg-paper px-4 py-3"><strong>{report.unvalued} foreign payment{report.unvalued === 1 ? " has" : "s have"} no rupee value yet,</strong> so revenue is incomplete.</p>}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <StatTile label="Unique visitors" value={whole(total.visitors)} hint="Browsers that opened a tagged ad link" />
        <StatTile label="Completed registrations" value={whole(total.registrations)} hint="Form accepted, paid or not" />
        <StatTile label="Paying customers" value={whole(total.customers)} hint={`${total.payments} verified Razorpay payment${total.payments === 1 ? "" : "s"}`} />
        <StatTile label="Gross revenue" value={money(total.gross)} hint="Before refunds" />
        <StatTile label="Refunds" value={money(total.refunds)} hint={`${total.fullRefunds} full, ${total.partialRefunds} partial`} tone="muted" />
        <StatTile label="Net revenue" value={money(total.net)} hint="Gross revenue − refunds" />
        <StatTile label="Actual ad spend" value={total.spend === null ? "Not entered" : money(total.spend)} hint={total.missing.length ? `Incomplete: ${total.missing.length} day${total.missing.length === 1 ? "" : "s"} missing` : "As entered from ChatGPT Ads"} tone={total.spend === null ? "muted" : "ink"} />
        <StatTile label="Cost per paying customer" value={cost(total)} hint="Actual spend ÷ distinct customers" tone={total.costPerCustomer === null ? "muted" : "ink"} />
        <StatTile label="Return after spend" value={back(total)} hint="Net revenue − actual spend" tone={total.returnAfterSpend === null ? "muted" : "ink"} />
        <StatTile label="Overall ROI" value={roi(total)} hint="(Net revenue − spend) ÷ spend" tone={total.roi === null ? "muted" : "ink"} />
        <StatTile label="ROAS" value={roas(total)} hint="Gross revenue ÷ spend. Ignores refunds, so it is not ROI" tone={total.roas === null ? "muted" : "ink"} />
        <StatTile label="Clicks reported by ChatGPT Ads" value={total.clicks === null ? "Not entered" : whole(total.clicks)} hint="Typed or imported with the spend" tone={total.clicks === null ? "muted" : "ink"} />
      </div>

      <Section title="By ad" note="A sale counts for the ad that was clicked, even if the person bought the other offer. One person can appear under both ads, so visitors and customers may add up to more than the totals.">
        {rows.length === 0 ? (
          <EmptyState title="Nothing yet" body="An ad appears here after its first tagged visit, or once its spend is entered." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[72rem] text-left text-sm">
              <thead className="border-b border-line/40 text-xs uppercase tracking-wider text-muted">
                <tr>
                  <th className={th}>Ad</th><th className={th}>Visitors</th><th className={th}>Registered</th><th className={th}>Payments</th><th className={th}>Customers</th>
                  <th className={th}>Gross</th><th className={th}>Refunds</th><th className={th}>Net</th><th className={th}>Spend</th>
                  <th className={th}>Cost / customer</th><th className={th}>Return</th><th className={th}>ROI</th><th className={th}>ROAS</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(({ key, name, detail, t, noSpend }) => (
                  <tr key={key} className="border-b border-line/20">
                    <th scope="row" className="py-2.5 pr-4 align-top font-bold">{name}<span className="block font-mono text-xs font-normal text-muted">{detail}</span></th>
                    <td className={td}>{t.visitors}</td><td className={td}>{t.registrations}</td><td className={td}>{t.payments}</td><td className={td}>{t.customers}</td>
                    <td className={td}>{money(t.gross)}</td><td className={td}><Refunds t={t} /></td><td className={td}>{money(t.net)}</td>
                    {noSpend
                      ? <td className={`${td} text-muted`} colSpan={5}>Can&apos;t be matched to an ad&apos;s spend. Included in the totals.</td>
                      : <><td className={td}><Spend t={t} /></td><td className={td}>{cost(t)}</td><td className={td}>{back(t)}</td><td className={td}>{roi(t)}</td><td className={td}>{roas(t)}</td></>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="mt-3 text-sm text-muted">
          Not from ChatGPT Ads: {others.payments} other verified payment{others.payments === 1 ? "" : "s"} for these two offers in the same dates, worth {money(others.gross)} before refunds. Not included above.
          {data.hidden > 0 && ` ${data.hidden} hidden test payment${data.hidden === 1 ? " is" : "s are"} also left out.`}
        </p>
      </Section>

      <Section title="By day" note="Revenue and refunds are on the day the payment was made, even if the refund came later.">
        {report.days.length === 0 ? <p className="text-sm text-muted">No activity in these dates.</p> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[44rem] text-left text-sm">
              <thead className="border-b border-line/40 text-xs uppercase tracking-wider text-muted">
                <tr><th className={th}>Day (IST)</th><th className={th}>Visitors</th><th className={th}>Registered</th><th className={th}>Payments</th><th className={th}>Gross</th><th className={th}>Refunds</th><th className={th}>Net</th><th className={th}>Spend</th></tr>
              </thead>
              <tbody>
                {report.days.map((d) => (
                  <tr key={d.day} className="border-b border-line/20">
                    <th scope="row" className="py-2.5 pr-4 align-top font-bold">{day(d.day)}</th>
                    <td className={td}>{d.visitors}</td><td className={td}>{d.registrations}</td><td className={td}>{d.payments}</td>
                    <td className={td}>{money(d.gross)}</td><td className={td}><Refunds t={d} /></td><td className={td}>{money(d.net)}</td>
                    <td className={td}>{d.spend === null ? "Not entered" : money(d.spend)}{d.missing.length > 0 && d.spend !== null && <span className="block text-xs font-semibold text-error">Incomplete</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Section>

      <Section title="Actual spend" note="Copy what ChatGPT Ads charged for each ad and day. The planned budget is only for comparison and is never counted as spend.">
        <div className="overflow-x-auto">
          <table className="mb-6 w-full min-w-[30rem] text-left text-sm">
            <thead className="border-b border-line/40 text-xs uppercase tracking-wider text-muted"><tr><th className={th}>Plan, {day(CAMPAIGN.from)} to {day(CAMPAIGN.to)}</th><th className={th}>Planned</th><th className={th}>Entered in these dates</th></tr></thead>
            <tbody>
              {report.offers.map((o) => (
                <tr key={o.offer} className="border-b border-line/20"><td className={td}>{CAMPAIGN.offers[o.offer].label}</td><td className={td}>{rupees(CAMPAIGN.offers[o.offer].target)} target</td><td className={td}>{o.spend === null ? "Not entered" : money(o.spend)}</td></tr>
              ))}
              <tr className="font-bold"><td className={td}>Campaign</td><td className={td}>{rupees(CAMPAIGN.cap)} cap</td><td className={td}>{total.spend === null ? "Not entered" : money(total.spend)}{total.spend !== null && total.spend > CAMPAIGN.cap * 100 && <span className="block text-xs text-error">Over the cap</span>}</td></tr>
            </tbody>
          </table>
        </div>
        <div className="grid gap-4 lg:grid-cols-2"><AddSpend today={today} ads={known} /><ImportSpend /></div>
        {data.spend.length > 0 && (
          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[44rem] text-left text-sm">
              <thead className="border-b border-line/40 text-xs uppercase tracking-wider text-muted"><tr><th className={th}>Day</th><th className={th}>Ad</th><th className={th}>Spend</th><th className={th}>Impressions</th><th className={th}>Clicks</th><th className={th}>Entered by</th><th className={th}><span className="sr-only">Remove</span></th></tr></thead>
              <tbody>
                {data.spend.map((s) => (
                  <tr key={`${s.day}${s.ad_id}`} className="border-b border-line/20">
                    <td className={td}>{day(s.day)}</td><td className={td}>{adName(s)}</td><td className={td}>{money(s.amount_paise)}</td><td className={td}>{s.impressions ?? "Not entered"}</td><td className={td}>{s.clicks ?? "Not entered"}</td>
                    <td className={td}>{s.entered_by}<span className="block text-xs text-muted">{s.source === "import" ? "Imported" : "Typed"}</span></td><td className={td}><RemoveSpend day={s.day} adId={s.ad_id} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Section>

      <Section title="Payments behind these numbers" note="Match these IDs with Razorpay.">
        {sales.length === 0 ? <p className="text-sm text-muted">No verified payments from ChatGPT Ads in these dates.</p> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[48rem] text-left text-sm">
              <thead className="border-b border-line/40 text-xs uppercase tracking-wider text-muted"><tr><th className={th}>Day</th><th className={th}>Payment</th><th className={th}>Ad</th><th className={th}>Bought</th><th className={th}>Paid</th><th className={th}>Refunded</th><th className={th}>Net</th></tr></thead>
              <tbody>
                {sales.map((p) => (
                  <tr key={p.payment_id} className="border-b border-line/20">
                    <td className={td}>{day(p.day)}</td><td className={`${td} font-mono text-xs`}>{p.payment_id}<span className="block text-muted">{p.order_id}</span></td>
                    <td className={td}>{adName(p)}</td><td className={td}>{CAMPAIGN.offers[p.track].label}</td>
                    <td className={td}>{p.amount_inr === null ? `${p.currency}, no INR value yet` : money(p.amount_inr)}</td><td className={td}>{money(refundInr(p))}</td><td className={td}>{p.amount_inr === null ? "Unknown" : money(p.amount_inr - refundInr(p))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Section>

      <Section title="How these are counted">
        <ul className="grid max-w-3xl list-disc gap-2 pl-5 text-sm">
          <li><strong>Tagged traffic is not verified clicks.</strong> Visitors are browsers that opened a link with the ad&apos;s tags. Anyone can copy that link. Only the clicks ChatGPT Ads reports are its own count.</li>
          <li><strong>Unassigned</strong> visits came from a ChatGPT Ads link, but its ad ID or offer tag was missing or not recognised.</li>
          <li><strong>Which ad gets the sale:</strong> the last ChatGPT ad opened in the same browser in the {AD_WINDOW_DAYS} days before checkout, even if they came back another way. Someone who switches browser or device, or turns analytics off, is not matched to an ad.</li>
          <li><strong>Registrations</strong> count each person once per offer, for the ad that first led them to complete the form.</li>
          <li><strong>Payments</strong> count only after Razorpay&apos;s signature is checked. Repeated confirmations of one payment count once.</li>
          <li><strong>Refunds</strong> are the amounts Razorpay actually returned on these payments, up to now. A customer who was refunded still counts as a paying customer.</li>
          <li><strong>Costs not included:</strong> Razorpay fees, GST or other tax not in the spend you enter, and the cost of teaching, mentoring and staff. Real profit is lower than the return shown here.</li>
        </ul>
      </Section>
    </>
  );
}
