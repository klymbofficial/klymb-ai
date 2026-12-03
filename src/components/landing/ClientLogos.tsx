import Image from "next/image";

/**
 * Companies upskilling their teams with Klymb (B2B clients), shown under the
 * hero. Logos are the clients' own, from their websites, in public/clients.
 * They sit in grey and take their own colours on hover; no links, so
 * visitors stay on the page.
 *
 * The row drifts slowly right to left without end (landing.css,
 * .kl-marquee), and pauses while pointed at. The track holds the same group
 * twice and slides by one group's width, so the loop has no seam; each group
 * repeats the logos so it is wider than the widest screen. Only the first
 * copy is read out by screen readers. With reduced motion it stands still.
 *
 * `size` is each logo's drawn height in px, tuned by eye so the four read as
 * the same size despite different padding and shapes. `knockout` marks a
 * logo that is white (made for a dark header), drawn dark here instead.
 */
const CLIENTS = [
  { name: "NextGen Identity", src: "/clients/nextgen-identity.png", w: 846, h: 300, size: 44 },
  { name: "DAStek Softwares", src: "/clients/dastek.png", w: 191, h: 76, size: 54, knockout: true },
  { name: "Digikraft 360", src: "/clients/digikraft-360.png", w: 661, h: 293, size: 58 },
  { name: "Multisoft Systems", src: "/clients/multisoft.svg", w: 200, h: 70, size: 46 },
];

/** How many times the logos repeat inside one group. */
const REPEATS = 3;

function Group({ copy }: { copy?: boolean }) {
  return (
    <ul className="kl-clients-list" aria-hidden={copy || undefined}>
      {Array.from({ length: REPEATS }, (_, r) =>
        CLIENTS.map((c) => (
          <li key={`${r}-${c.name}`} className="kl-client" aria-hidden={(!copy && r > 0) || undefined}>
            <Image
              src={c.src}
              alt={copy || r > 0 ? "" : c.name}
              width={c.w}
              height={c.h}
              unoptimized={c.src.endsWith(".svg")}
              className={c.knockout ? "kl-client-logo kl-client-logo--knockout" : "kl-client-logo"}
              style={{ height: c.size, width: "auto" }}
            />
          </li>
        )),
      )}
    </ul>
  );
}

export function ClientLogos() {
  return (
    <section className="kl-clients" aria-labelledby="clients-title" data-reveal="">
      <h2 id="clients-title" className="kl-clients-title">
        Teams at these companies learn on Klymb
      </h2>
      <div className="kl-marquee">
        <div className="kl-marquee-track">
          <Group />
          <Group copy />
        </div>
      </div>
    </section>
  );
}
