import { useEffect, useRef } from "react";
import { deferGsap } from "../../../deferGsap";

const HEADING_FONT = '"Archivo", ui-sans-serif, system-ui, sans-serif';

const C = { primary: "#001022", primaryHover: "#0B3D91", accent: "#BCD0FF", border: "#E2E8F0" };

const IMAGES = {
  coins: "https://i.pinimg.com/1200x/8f/18/78/8f187809951d3b96d74b2b7301465907.jpg",
  calc: "https://i.pinimg.com/736x/ad/a4/c7/ada4c737671b77d821b8b5d96d07e8d7.jpg",
  chart: "https://i.pinimg.com/1200x/e2/3f/12/e23f12d9dbe5b2ab3e986be1c80668e7.jpg",
};

/* "@name" = picture chip inside the sentence
   "*WORD" = highlighted word (soft blue)
   "_WORD" = highlighted word with a hand-drawn underline */
const TEXT = [
  "CASH", "FLOW", "*SURPRISES,", "@coins", "TAX-TIME", "*PANIC", "AND", "ENDLESS", "@calc", "*PAPERWORK?",
  "WE’VE", "HANDLED", "IT", "ALL", "BEFORE,", "AND", "WE", "KNOW", "EXACTLY", "HOW", "TO", "_HELP.", "@chart",
];

/* Plain-text version for screen readers (the visual words are split up) */
const PLAIN = TEXT.filter((t) => !t.startsWith("@")).map((t) => t.replace(/^[*_]/, "")).join(" ");

/* each picture leans a different way, and straightens up on hover */
const TILT = { coins: "-rotate-6", calc: "rotate-3", chart: "-rotate-3" };

const CSS = `
@keyframes ks-drift-a { 0%, 100% { transform: translate(0, 0); } 50% { transform: translate(6%, 10%); } }
@keyframes ks-drift-b { 0%, 100% { transform: translate(0, 0); } 50% { transform: translate(-8%, -8%); } }
.ks-glow-a { animation: ks-drift-a 14s ease-in-out infinite; }
.ks-glow-b { animation: ks-drift-b 18s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) { .ks-glow-a, .ks-glow-b { animation: none; } }
`;

function Chip({ name }) {
  const image = IMAGES[name];
  if (!image) return null;
  return (
    <span className="ks-chip relative top-[-0.03em] mx-[0.08em] inline-block h-[0.95em] w-[1.55em] align-middle">
      <span className="ks-float block h-full w-full">
        <span
          className={`group block h-full w-full overflow-hidden rounded-[0.28em] border-2 border-white/80 bg-white shadow-[0_14px_30px_-12px_rgba(0,0,0,0.7)] transition-transform duration-500 ease-out hover:z-10 hover:rotate-0 hover:scale-[1.18] ${TILT[name]}`}
        >
          <img
            src={image}
            alt=""
            draggable={false}
            loading="lazy"
            className="h-full w-full scale-110 object-cover transition-transform duration-700 ease-out group-hover:scale-125"
          />
        </span>
      </span>
    </span>
  );
}

/* Each word sits in a mask so it can slide up into view; the mask also lights up as you scroll */
function Word({ children, mark }) {
  return (
    <span className="ks-mask inline-block overflow-hidden py-[0.05em] align-bottom">
      <span
        className={`ks-word relative inline-block will-change-transform ${mark ? "" : ""}`}
        style={mark ? { color: C.accent } : undefined}
      >
        {children}
        {mark === "under" && (
          <svg
            aria-hidden="true"
            viewBox="0 0 100 8"
            preserveAspectRatio="none"
            className="absolute -bottom-[0.02em] left-0 h-[0.2em] w-full overflow-visible"
            fill="none"
            stroke={C.accent}
            strokeWidth="3.5"
            strokeLinecap="round"
          >
            <path className="ks-under" pathLength="1" strokeDasharray="1" d="M2 5 C 25 1, 45 8, 70 3 S 94 4, 98 2" />
          </svg>
        )}
      </span>
    </span>
  );
}

export default function SectionFive() {
  const root = useRef(null);

  useEffect(
    () =>
      deferGsap((gsap, ScrollTrigger) => {
        const ctx = gsap.context(() => {
          const mm = gsap.matchMedia();

          mm.add("(prefers-reduced-motion: no-preference)", () => {
            gsap
              .timeline({
                defaults: { ease: "power4.out" },
                scrollTrigger: { trigger: ".ks-card", start: "top 75%", once: true },
              })
              /* card lifts in, words rise, pictures pop, the underline draws */
              .from(".ks-card", { y: 40, opacity: 0, duration: 0.9, clearProps: "transform,opacity" })
              .from(".ks-word", { yPercent: 115, duration: 0.9, stagger: 0.03 }, "-=0.5")
              .from(
                ".ks-chip",
                { scale: 0.4, rotate: -14, opacity: 0, duration: 0.9, ease: "back.out(1.8)", stagger: 0.15, clearProps: "transform,opacity" },
                "<0.2",
              )
              .from(".ks-under", { strokeDashoffset: 1, duration: 1, ease: "power2.inOut" }, "-=0.3")
              /* start the idle float only after everything has landed */
              .add(() => {
                gsap.to(".ks-float", {
                  y: -5,
                  duration: 2.4,
                  ease: "sine.inOut",
                  yoyo: true,
                  repeat: -1,
                  stagger: { each: 0.35, from: "random" },
                });
              });

            /* the sentence lights up word by word as you scroll through the card */
            const masks = gsap.utils.toArray(".ks-mask");
            gsap.set(masks, { opacity: 0.28 });
            gsap.to(masks, {
              opacity: 1,
              ease: "none",
              stagger: 0.1,
              scrollTrigger: { trigger: ".ks-card", start: "top 70%", end: "bottom 60%", scrub: true },
            });
          });
        }, root);

        ScrollTrigger.refresh();
        return () => ctx.revert();
      }),
    [],
  );

  return (
    <section ref={root} className="overflow-x-clip px-3 py-6 sm:px-5">
      <style>{CSS}</style>

      <div className="mx-auto max-w-[1760px]">
        <div
          className="ks-card relative mx-auto max-w-[1500px] overflow-hidden rounded-[2rem] px-6 py-14 text-center sm:rounded-[2.5rem] sm:px-12 md:py-24"
          style={{
            backgroundColor: C.primary,
            backgroundImage:
              "radial-gradient(60% 80% at 15% 0%, rgba(255,255,255,0.16), transparent 70%), radial-gradient(50% 70% at 100% 100%, rgba(0,16,34,0.35), transparent 70%)",
          }}
        >
          {/* slow drifting glows + fine dot grid */}
          <span
            aria-hidden="true"
            className="ks-glow-a pointer-events-none absolute -left-24 top-1/4 h-72 w-72 rounded-full blur-3xl"
            style={{ backgroundColor: "rgba(11,61,145,0.45)" }}
          />
          <span
            aria-hidden="true"
            className="ks-glow-b pointer-events-none absolute -right-20 bottom-0 h-72 w-72 rounded-full blur-3xl"
            style={{ backgroundColor: "rgba(188,208,255,0.16)" }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-60"
            style={{
              backgroundImage: "radial-gradient(rgba(255,255,255,0.07) 1px, transparent 1px)",
              backgroundSize: "26px 26px",
              maskImage: "radial-gradient(70% 70% at 50% 50%, #000, transparent)",
              WebkitMaskImage: "radial-gradient(70% 70% at 50% 50%, #000, transparent)",
            }}
          />

          <p
            style={{ fontFamily: HEADING_FONT }}
            className="relative mx-auto max-w-[1200px] text-[clamp(1.5rem,3.6vw,3.1rem)] font-semibold uppercase leading-[1.18] tracking-[-0.02em] text-white [text-wrap:balance]"
          >
            <span className="sr-only">{PLAIN}</span>
            <span aria-hidden="true">
              {TEXT.map((t, i) => {
                if (t.startsWith("@")) {
                  return (
                    <span key={i}>
                      <Chip name={t.slice(1)} />{" "}
                    </span>
                  );
                }
                const mark = t.startsWith("*") ? "color" : t.startsWith("_") ? "under" : null;
                return (
                  <span key={i}>
                    <Word mark={mark}>{mark ? t.slice(1) : t}</Word>{" "}
                  </span>
                );
              })}
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}