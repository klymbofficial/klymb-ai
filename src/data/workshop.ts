/**
 * The words on /webinar, the long public page for the current webinar (now
 * the free, global "Claude Masterclass"). The date, time and sign-up come from src/lib/webinar.ts; the
 * headlines, figures and answers below belong to this page only.
 *
 * Every headline links to its original publication, and every figure is as
 * that publication reported it. Check them again before the next webinar.
 */

export interface Headline {
  outlet: string;
  when: string;
  title: string;
  blurb: string;
  href: string;
  /** The tilt of the cutting, in degrees, so the row looks pinned up by hand. */
  tilt: number;
  /** Pixels it sits lower than its neighbours. */
  drop?: number;
}

export interface Stat {
  value: string;
  label: string;
  source?: string;
  /** Drawn pale: the figure we want you to compare against. */
  faded?: boolean;
  /** Drawn in the brand red, on the dark section. */
  accent?: boolean;
}

export const LAYOFF_HEADLINES: Headline[] = [
  {
    outlet: "Reuters", when: "Bengaluru · Aug 2025", tilt: -1.4,
    title: "India tech giant TCS layoffs herald AI shakeup of $283 billion outsourcing sector",
    blurb: "Experts say the trend could eliminate “around half a million jobs over the next two to three years.”",
    href: "https://tech.yahoo.com/ai/articles/analysis-india-tech-giant-tcs-052643308.html",
  },
  {
    outlet: "Latin Times", when: "Nov 2026", tilt: 1.1, drop: 18,
    title: "Tech Companies Cut More Than 206,000 Jobs This Year While Pouring An Estimated $700 Billion Into AI",
    blurb: "AI was the top stated reason for US job cuts, according to the report.",
    href: "https://www.latintimes.com/ai-cited-us-tech-layoffs-2026-601307",
  },
  {
    outlet: "Yahoo Finance", when: "2026", tilt: -0.6,
    title: "Monday.com is the latest tech company to blame AI for layoffs. Here are 20 others",
    blurb: "Meta “laid off about 8,000 employees, roughly 10% of its workforce” in May 2026.",
    href: "https://finance.yahoo.com/technology/ai/articles/running-list-major-tech-layoffs-012755703.html",
  },
  {
    outlet: "Deccan Herald", when: "8 Aug 2025", tilt: 1.6, drop: 10,
    title: "Adapt or perish: TCS layoffs mark the start of AI reckoning for India's IT sector",
    blurb: "Analysts name people managers, testers and mid-career professionals as most exposed.",
    href: "https://www.deccanherald.com/business/adapt-or-perish-tcs-layoffs-mark-the-start-of-ai-reckoning-for-indias-it-sector-3671984",
  },
];

export const LAYOFF_STATS: Stat[] = [
  { value: "2,06,877", label: "tech workers laid off in 2026", source: "TrueUp tracker, as of 15 Nov 2026" },
  { value: "12,000+", label: "jobs cut at TCS, its largest layoff ever", source: "Reuters, 2025" },
  { value: "1,21,401", label: "US job cuts that named AI as the reason, Jan–Oct 2026", source: "Challenger, Gray & Christmas" },
];

export const HIRING_HEADLINES: Headline[] = [
  {
    outlet: "Careerindia", when: "Nov 2026", tilt: -1,
    title: "India's Hiring Surge: AI and ML Roles Jump 32%. Here's Where the Jobs Are",
    blurb: "Naukri JobSpeak, October 2026. In the same month, “general software and QA hiring grew just 1%.”",
    href: "https://www.careerindia.com/news/india-job-market-2026-ai-ml-hiring-surge-october-report-011-68141.html",
  },
  {
    outlet: "World Economic Forum", when: "Jan 2025", tilt: 1.2, drop: 16,
    title: "170 million jobs created, 92 million displaced by 2030",
    blurb: "Future of Jobs Report 2025. A net 78 million new jobs, and about 39% of core job skills will change.",
    href: "https://www.weforum.org/publications/the-future-of-jobs-report-2025/",
  },
  {
    outlet: "Nasscom, via BHRRC", when: "2025", tilt: -0.5,
    title: "India needs a million AI professionals. Not even 20% of its IT workforce is AI-skilled.",
    blurb: "Companies are hiring for new skills while letting go of people without them.",
    href: "https://www.business-humanrights.org/en/latest-news/india-mass-layoffs-at-tcs-amid-ai-driven-restructuring-spark-fears-of-job-loss-skills-mismatch-and-shrinking-middle-class-in-it-sector/",
  },
];

export const HIRING_STATS: Stat[] = [
  { value: "+32%", label: "AI and ML hiring in India, Oct 2026", accent: true },
  { value: "+1%", label: "general software and QA hiring, same month", faded: true },
  { value: "+78M", label: "net new jobs worldwide by 2030" },
];

export const SKILL_STATEMENT =
  "Companies aren't only hiring people who use AI. They're hiring people who can build with it: connect a model to their data, their tools and their customers. You can start learning that in one hour.";

/** The hero, the closing panel and the page's title in search and on shares. */
export const PAGE = {
  heroLine: "Find jobs that fit your CV",
  heroAccent: "with Claude Free.",
  heroLede: "Stop guessing which jobs to apply for. In one free live hour, use Claude to compare two sample job descriptions with a sample CV, spot the missing skills and practise an interview answer. No coding needed.",
  closeLine: "Pick your next role",
  closeAccent: "and make your case.",
  metaTitle: "Claude Masterclass | Find jobs that fit your CV with Claude Free",
  metaPitch: "Practise job discovery, compare requirements, tailor a CV bullet and build a reusable Skill. Includes an optional Indeed exercise.",
  footer: "klymb.ai · Free Claude AI Engineer Bootcamp",
} as const;

export const AUDIENCES: [who: string, why: string][] = [
  ["Student or fresher", "Turn a college project into evidence for a role you want."],
  ["Changing careers", "Match what you have done to a new role and identify a gap to work on."],
  ["Working professional", "Decide which requirements your experience supports before tailoring your CV."],
];

export const NOT_FOR =
  "you already build your own MCP servers and Claude skills. You'd be bored, and we'd rather you send this to someone who isn't.";

export const FAQ: [q: string, a: string][] = [
  ["Is it really free?", "Yes. Register with your name, email and phone number for one of 95 live seats. A limited waitlist opens when those seats fill. No card needed."],
  ["Do I need to know how to code?", "No. Prompting, connectors and skills need no code. For MCP we show what happens under the hood, and you can follow without writing any."],
  ["Do I need a paid Claude plan?", "No. Bring a Claude Free account. Usage limits vary. Every exercise has a worked example or a plain-text option."],
  ["Do I need an Indeed account?", "Only for the optional connector. If sign-in or search fails, use the two example roles. You can finish without a personal CV or an application."],
  ["What's the surprise at the end?", "If we told you, it wouldn't be a surprise. It's free, it's useful, and it's only for people who stay till the last minute."],
  ["What do I need on the day?", "A laptop with a free Claude account, or a phone to watch along, and a steady connection. Open the ticket in your email five minutes early."],
];
