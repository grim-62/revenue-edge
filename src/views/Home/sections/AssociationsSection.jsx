import { useEffect, useRef, useState } from "react";

const HEADING_FONT = '"Archivo", ui-sans-serif, system-ui, sans-serif';

const C = {
  primary: "#001022",
  primaryHover: "#0B3D91",
  primaryLight: "#E8F0FF",
  accent: "#BCD0FF",
  textSecondary: "#475569",
  border: "#E2E8F0",
};

/* ───────── Your logos ─────────
   Files live in  public/associations/  (names are case-sensitive on the live site).
   `href` = the association's own website, opened in a new tab.
   If a picture is missing, the organisation name is shown instead, so nothing breaks. */
const DEFAULT_LOGOS = [
  { name: "Tax Practitioners Board", src: "/associations/tpb.webp", href: "https://www.tpb.gov.au" },
  { name: "Institute of Public Accountants", src: "/associations/IPA.webp", href: "https://www.publicaccountants.org.au" },
  { name: "Xero", src: "/associations/xero.webp", href: "https://www.xero.com/au/" },
  { name: "Intuit QuickBooks", src: "/associations/intuit.webp", href: "https://quickbooks.intuit.com/au/" },
  { name: "MYOB", src: "/associations/myob.webp", href: "https://www.myob.com/au" },
];

/* Entrance + idle motion: plain CSS (transform + opacity only), switched on by an
   IntersectionObserver. No GSAP needed, so nothing waits for a download. */
const CSS = `
.as-reveal .as-word { display: inline-block; transform: translateY(115%); transition: transform 1s cubic-bezier(0.22, 1, 0.36, 1); }
.as-reveal .as-rule { transform: scaleX(0); transform-origin: left center; transition: transform 1.1s cubic-bezier(0.76, 0, 0.24, 1) 0.5s; }
.as-reveal .as-line { transform: scaleX(0); transform-origin: left center; transition: transform 1.6s cubic-bezier(0.76, 0, 0.24, 1) 0.25s; }
.as-reveal .as-tile { opacity: 0; transform: translateY(32px) scale(0.92); transition: opacity 0.8s ease, transform 0.9s cubic-bezier(0.34, 1.4, 0.64, 1); }

.as-reveal.as-in .as-word { transform: none; }
.as-reveal.as-in .as-rule,
.as-reveal.as-in .as-line { transform: scaleX(1); }
.as-reveal.as-in .as-tile { opacity: 1; transform: none; }

/* gentle idle float, each tile on its own rhythm (starts after the entrance has landed) */
@keyframes as-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-5px); } }
.as-reveal.as-in .as-float { animation: as-float 5s ease-in-out infinite; }

@media (prefers-reduced-motion: reduce) {
  .as-reveal .as-word, .as-reveal .as-rule, .as-reveal .as-line, .as-reveal .as-tile { opacity: 1; transform: none; transition: none; }
  .as-reveal.as-in .as-float { animation: none; }
}
`;

/* Heading words rise out of a mask, one after another */
function Words({ text, base = 0.2 }) {
  return text.split(" ").map((word, i) => (
    <span key={`${word}-${i}`}>
      <span className="inline-block overflow-hidden py-[0.05em] align-bottom">
        <span className="as-word" style={{ transitionDelay: `${base + i * 0.09}s` }}>
          {word}
        </span>
      </span>{" "}
    </span>
  ));
}

const ArrowUpRight = () => (
  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M7 17L17 7M8 7h9v9" />
  </svg>
);

/* One logo tile: lifts, lights up and sweeps a shine on hover. The whole tile links to the
   association's website. */
function LogoTile({ logo, index }) {
  const [failed, setFailed] = useState(false);

  return (
    <li className="as-tile" style={{ transitionDelay: `${0.55 + index * 0.11}s` }}>
      <div className="as-float" style={{ animationDelay: `${index * 0.6}s` }}>
        <a
          href={logo.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${logo.name} website (opens in a new tab)`}
          className="group/tile relative grid h-24 w-full place-items-center overflow-hidden rounded-2xl border bg-white px-6 outline-none transition-[transform,box-shadow,border-color] duration-500 ease-out hover:-translate-y-1.5 hover:shadow-[0_24px_40px_-24px_rgba(0,16,34,0.4)] focus-visible:-translate-y-1.5 focus-visible:ring-2 focus-visible:ring-[#0B3D91] focus-visible:ring-offset-2 sm:h-28"
          style={{ borderColor: C.border }}
        >
          {/* soft blue wash that fades in on hover */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover/tile:opacity-100"
            style={{ background: `radial-gradient(80% 90% at 50% 0%, ${C.primaryLight}, transparent 75%)` }}
          />
          {/* shine sweep */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -translate-x-[130%] -skew-x-12 bg-gradient-to-r from-transparent via-white/90 to-transparent transition-transform duration-[900ms] ease-out group-hover/tile:translate-x-[420%]"
          />

          {failed ? (
            <span className="relative text-center text-sm font-bold leading-snug" style={{ color: C.primary }}>
              {logo.name}
            </span>
          ) : (
            <img
              src={logo.src}
              alt=""
              loading="lazy"
              decoding="async"
              draggable={false}
              onError={() => setFailed(true)}
              /* multiply hides a white background on logos that do not have a transparent one */
              className="relative max-h-14 w-auto max-w-full object-contain mix-blend-multiply transition-transform duration-500 ease-out group-hover/tile:scale-110 sm:max-h-[4.25rem]"
            />
          )}

          {/* link arrow */}
          <span
            aria-hidden="true"
            className="absolute right-2.5 top-2.5 grid h-6 w-6 place-items-center rounded-full opacity-0 transition-opacity duration-300 group-hover/tile:opacity-100 group-focus-visible/tile:opacity-100"
            style={{ backgroundColor: C.primary, color: "#fff" }}
          >
            <ArrowUpRight />
          </span>
        </a>
      </div>
    </li>
  );
}

export default function AssociationsSection({ logos = DEFAULT_LOGOS }) {
  const root = useRef(null);

  /* switch the entrance on once the section scrolls into view */
  useEffect(() => {
    const el = root.current;
    if (!el) return undefined;

    if (typeof IntersectionObserver === "undefined") {
      el.classList.add("as-in");
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add("as-in");
          observer.disconnect();
        }
      },
      { threshold: 0.2, rootMargin: "0px 0px -6% 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={root}
      aria-labelledby="associations-heading"
      className="as-reveal overflow-x-clip px-3 py-6 sm:px-5"
    >
      <style>{CSS}</style>

      <div className="mx-auto max-w-[1760px] px-2 py-10 sm:px-6 md:py-16">
        <div className="mx-auto max-w-[1500px]">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:gap-14">
            {/* heading + drawn rule */}
            <div className="shrink-0 lg:w-60">
              <h2
                id="associations-heading"
                aria-label="Our Associations"
                style={{ fontFamily: HEADING_FONT, color: C.primary }}
                className="text-[clamp(1.6rem,2.6vw,2.2rem)] font-semibold uppercase leading-[1.05] tracking-[-0.025em]"
              >
                <span aria-hidden="true">
                  <Words text="Our Associations" />
                </span>
              </h2>
              <span
                aria-hidden="true"
                className="as-rule mt-4 block h-[3px] w-14 rounded-full"
                style={{ backgroundImage: `linear-gradient(90deg, ${C.primaryHover}, ${C.accent})` }}
              />
            </div>

            {/* logos strung along a line that draws itself */}
            <div className="relative min-w-0 flex-1">
              <span
                aria-hidden="true"
                className="as-line absolute left-0 right-0 top-1/2 hidden h-px lg:block"
                style={{ backgroundColor: C.border }}
              />
              <ul
                className="relative grid gap-4 sm:gap-5"
                style={{ gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))" }}
              >
                {logos.map((logo, i) => (
                  <LogoTile key={logo.name} logo={logo} index={i} />
                ))}
              </ul>
            </div>
          </div>

          {/* bottom hairline */}
          <span
            aria-hidden="true"
            className="as-line mt-10 block h-px w-full"
            style={{ backgroundColor: C.border }}
          />
        </div>
      </div>
    </section>
  );
}