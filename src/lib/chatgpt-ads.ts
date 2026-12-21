/**
 * ChatGPT Ads: the campaign, its link tags, and the rules for spend entered
 * by hand. Pure, so the pages, the API and the tests share it.
 *
 * The ad links look like
 *   /system-design?utm_source=chatgpt&utm_medium=paid&utm_campaign=klymb_in_courses&utm_content=system-design&ad_id={ad_id}
 * where ChatGPT Ads fills in {ad_id}. A visit with these tags is "tagged
 * traffic": anyone can copy the link, so it is not proof of a paid click.
 */

export const AD_OFFERS = ["system-design", "subscription"] as const;
export type AdOffer = (typeof AD_OFFERS)[number];

export const CHATGPT_CAMPAIGN = {
  source: "chatgpt",
  medium: "paid",
  campaign: "klymb_in_courses",
  /** Planned days, in India. */
  from: "2026-12-24",
  to: "2026-12-27",
  /** Plans, in rupees. Shown beside actual spend and never used as spend. */
  cap: 2900,
  offers: {
    "system-design": { label: "System Design", path: "/system-design", target: 1800, adPrice: 499 },
    subscription: { label: "All-Access subscription", path: "/subscription", target: 1100, adPrice: 1999 },
  } satisfies Record<AdOffer, { label: string; path: string; target: number; adPrice: number }>,
} as const;

export const isAdOffer = (v: unknown): v is AdOffer => AD_OFFERS.includes(v as AdOffer);

/** An ad's ID, or null when it is missing or ChatGPT Ads never filled in "{ad_id}". */
export const adIdOf = (v: unknown) => (typeof v === "string" && /^[A-Za-z0-9_-]{1,64}$/.test(v) ? v : null);

export interface AdTag { offer: AdOffer | null; adId: string | null; campaign: string | null }

/**
 * The ad behind a link's tags, or null when it isn't a ChatGPT Ads link.
 * ChatGPT's own answers link with utm_source=chatgpt.com and no "paid": those
 * are organic. An ad link from another campaign, or with an unknown
 * utm_content, is kept with no offer, so it counts as unassigned.
 */
export function adTagOf(q: { get(name: string): string | null }): AdTag | null {
  if (q.get("utm_source") !== CHATGPT_CAMPAIGN.source || q.get("utm_medium") !== CHATGPT_CAMPAIGN.medium) return null;
  const raw = q.get("utm_campaign");
  const campaign = raw && /^[\w.-]{1,60}$/.test(raw) ? raw : null;
  const content = q.get("utm_content");
  return {
    offer: campaign === CHATGPT_CAMPAIGN.campaign && isAdOffer(content) ? content : null,
    adId: adIdOf(q.get("ad_id")),
    campaign,
  };
}

/** First-party cookie: a random browser id and the last ad visit. Nothing personal. */
export const AD_COOKIE = "klymb_ad";
/** A purchase within this many days of the last ad visit counts for that ad. */
export const AD_WINDOW_DAYS = 30;

const UUID = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
export function adCookieOf(value: string | undefined) {
  const m = value?.match(new RegExp(`^(${UUID})\\.(${UUID})$`));
  return m ? { visitor: m[1], touch: m[2] } : null;
}

// ── Spend ───────────────────────────────────────────────────

export interface SpendInput { day: string; adId: string; offer: string; amount: string; impressions: string; clicks: string }
export interface SpendRow { day: string; ad_id: string; offer: AdOffer; amount_paise: number; impressions: number | null; clicks: number | null }

/** A real calendar day as YYYY-MM-DD. */
export function isDay(v: unknown): v is string {
  if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
}

/** No single ad here spends more than this in a day: a bigger number is a typing mistake. */
export const MAX_DAY_SPEND = 100_000;

/** One day's spend for one ad, checked. `today` is today in India. */
export function spendRowOf(i: SpendInput, today: string): { row: SpendRow } | { problem: string } {
  const day = i.day.trim();
  if (!isDay(day)) return { problem: "The date must be a real day, written YYYY-MM-DD." };
  if (day > today) return { problem: `${day} hasn't happened yet. Enter actual spend only.` };
  const ad_id = adIdOf(i.adId.trim());
  if (!ad_id) return { problem: "The ad ID must be the one ChatGPT Ads shows: letters, digits, - and _ only." };
  const offer = i.offer.trim();
  if (!isAdOffer(offer)) return { problem: `The offer must be ${AD_OFFERS.join(" or ")}.` };
  const amount = i.amount.trim().replace(/^₹\s*/, "");
  if (!/^(\d+|\d{1,3}(,\d{2,3})+)(\.\d{1,2})?$/.test(amount)) return { problem: "The spend must be rupees, like 412.50. Enter 0 for a day the ad cost nothing." };
  const amount_paise = Math.round(Number(amount.replace(/,/g, "")) * 100);
  if (amount_paise > MAX_DAY_SPEND * 100) return { problem: `The spend is over ₹${MAX_DAY_SPEND.toLocaleString("en-IN")} for one day. Check the number.` };
  const counts: (number | null)[] = [];
  for (const [text, name] of [[i.impressions, "Impressions"], [i.clicks, "Clicks"]]) {
    const v = text.trim().replace(/,/g, "");
    if (!v) { counts.push(null); continue; }
    if (!/^\d{1,9}$/.test(v)) return { problem: `${name} must be a whole number, or blank.` };
    counts.push(Number(v));
  }
  return { row: { day, ad_id, offer, amount_paise, impressions: counts[0], clicks: counts[1] } };
}

/** One line of CSV, or of cells pasted from a spreadsheet (tabs). */
function cells(line: string) {
  if (line.includes("\t")) return line.split("\t").map((c) => c.trim());
  const out: string[] = [];
  let cell = "", quoted = false;
  for (let i = 0; i < line.length; i += 1) {
    const c = line[i];
    if (quoted && c === '"' && line[i + 1] === '"') { cell += '"'; i += 1; }
    else if (c === '"') quoted = !quoted;
    else if (c === "," && !quoted) { out.push(cell.trim()); cell = ""; }
    else cell += c;
  }
  return [...out, cell.trim()];
}

export const SPEND_COLUMNS = ["date", "ad_id", "offer", "spend_inr", "impressions", "clicks"] as const;
export const MAX_IMPORT_ROWS = 500;

/** A whole import, all or nothing: one bad line and no rows come back. */
export function parseSpendImport(text: string, today: string): { rows: SpendRow[] } | { problems: string[] } {
  const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/).map((line, i) => ({ line, n: i + 1 })).filter((l) => l.line.trim());
  if (!lines.length) return { problems: ["Nothing to import."] };
  const head = cells(lines[0].line).map((c) => c.toLowerCase());
  const missing = SPEND_COLUMNS.slice(0, 4).filter((c) => !head.includes(c));
  if (missing.length) return { problems: [`The first line must name the columns. Missing: ${missing.join(", ")}.`] };
  if (new Set(head).size !== head.length) return { problems: ["The first line names a column twice."] };
  if (lines.length === 1) return { problems: ["There are no rows under the column names."] };
  if (lines.length - 1 > MAX_IMPORT_ROWS) return { problems: [`Import at most ${MAX_IMPORT_ROWS} rows at a time.`] };

  const rows: SpendRow[] = [], problems: string[] = [], seen = new Map<string, number>();
  for (const { line, n } of lines.slice(1)) {
    const c = cells(line);
    // An unquoted 1,234 would otherwise shift every later column.
    if (c.length > head.length) { problems.push(`Line ${n}: more values than columns. Put quotes around numbers with commas.`); continue; }
    const at = (name: string) => c[head.indexOf(name)] ?? "";
    const out = spendRowOf({ day: at("date"), adId: at("ad_id"), offer: at("offer"), amount: at("spend_inr"), impressions: at("impressions"), clicks: at("clicks") }, today);
    if ("problem" in out) { problems.push(`Line ${n}: ${out.problem}`); continue; }
    const key = `${out.row.day}|${out.row.ad_id}`;
    if (seen.has(key)) problems.push(`Line ${n}: same date and ad as line ${seen.get(key)}.`);
    seen.set(key, n);
    rows.push(out.row);
  }
  return problems.length ? { problems } : { rows };
}
