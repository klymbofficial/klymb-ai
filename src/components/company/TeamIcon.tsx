/** Line icons for teams, picked from the team's name. Decorative: the name sits beside it. */
const ICONS: Record<string, React.ReactNode> = {
  content: <path d="M4 20h4L19 9a2.1 2.1 0 0 0-3-3L5 17zM14 8l3 3M13 20h7" />,
  editing: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 9h18M7 5l2 4M12 5l2 4M17 5l2 4M10 12.5v4l3.5-2z" />
    </>
  ),
  finance: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M8.5 7.5h7M8.5 10.5h7M11 7.5c2.2 0 3.3 1.2 3.3 3s-1.4 3-3.8 3h-1L14 17" />
    </>
  ),
  operations: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" />
    </>
  ),
  sales: <path d="M3 17l6-6 4 4 8-8M15 7h6v6" />,
  technical: <path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14" />,
  marketing: <path d="M3 10v4a1 1 0 0 0 1 1h2l5 4V5L6 9H4a1 1 0 0 0-1 1zM15 9a4 4 0 0 1 0 6M18 6a8 8 0 0 1 0 12" />,
  design: (
    <>
      <path d="M12 3a9 9 0 1 0 0 18c1 0 1.6-.8 1.6-1.6 0-.5-.2-.8-.5-1.2-.3-.3-.5-.7-.5-1.2 0-.9.7-1.6 1.6-1.6H16a5 5 0 0 0 5-5C21 6.6 17 3 12 3z" />
      <circle cx="7.5" cy="11" r="1" />
      <circle cx="10" cy="7" r="1" />
      <circle cx="15" cy="7.5" r="1" />
    </>
  ),
  support: (
    <>
      <path d="M4 14v-2a8 8 0 0 1 16 0v2" />
      <rect x="3" y="13" width="4" height="6" rx="1.5" />
      <rect x="17" y="13" width="4" height="6" rx="1.5" />
      <path d="M19 19c0 1.5-1.5 2.5-4 2.5h-2" />
    </>
  ),
  hr: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5M16 4.5a3.5 3.5 0 0 1 0 7M18 14.8c2 .8 3.2 2.6 3.6 5.2" />
    </>
  ),
  legal: <path d="M12 3v18M7 21h10M5 7h14M5 7l-3 7a3.5 3.5 0 0 0 6 0zM19 7l-3 7a3.5 3.5 0 0 0 6 0z" />,
  data: (
    <>
      <ellipse cx="12" cy="5.5" rx="8" ry="2.5" />
      <path d="M4 5.5v13c0 1.4 3.6 2.5 8 2.5s8-1.1 8-2.5v-13M4 12c0 1.4 3.6 2.5 8 2.5s8-1.1 8-2.5" />
    </>
  ),
  product: (
    <>
      <path d="M12 2.5l8.5 4.75v9.5L12 21.5l-8.5-4.75v-9.5z" />
      <path d="M3.5 7.25L12 12l8.5-4.75M12 12v9.5" />
    </>
  ),
  team: (
    <>
      <circle cx="12" cy="7.5" r="3" />
      <circle cx="5" cy="10" r="2.2" />
      <circle cx="19" cy="10" r="2.2" />
      <path d="M6.5 20c.6-3.3 2.8-5.5 5.5-5.5s4.9 2.2 5.5 5.5M1.5 18.5c.4-2 1.7-3.3 3.5-3.3M22.5 18.5c-.4-2-1.7-3.3-3.5-3.3" />
    </>
  ),
};

/** Words in a team's name, matched in order: the first hit wins; anything else gets a plain group icon. */
const MATCHES: [RegExp, string][] = [
  [/edit|video|post.?prod|film|media/, "editing"],
  [/content|writ|copy|blog|editorial/, "content"],
  [/financ|account|billing|payroll|tax/, "finance"],
  [/operat|\bops\b|admin|logistic/, "operations"],
  [/sales|business dev|\bbd\b|revenue|growth/, "sales"],
  [/tech|engineer|develop|\bit\b|software|\bdev/, "technical"],
  [/market|brand|social|\bpr\b|communic/, "marketing"],
  [/design|creative|\bui\b|\bux\b|art/, "design"],
  [/support|success|service|help/, "support"],
  [/\bhr\b|human|people|talent|recruit|hiring/, "hr"],
  [/legal|complian|law|policy/, "legal"],
  [/data|analyt|insight|research/, "data"],
  [/product/, "product"],
];

export function teamIconKey(name: string): string {
  const n = name.toLowerCase();
  return MATCHES.find(([re]) => re.test(n))?.[1] ?? "team";
}

/** "Content" → "Content team"; a name that already says team is left alone. */
export function teamLabel(name: string): string {
  return /\bteam\b/i.test(name) ? name : `${name} team`;
}

export function TeamIcon({ name, size = 20, className }: { name: string; size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      {ICONS[teamIconKey(name)]}
    </svg>
  );
}
