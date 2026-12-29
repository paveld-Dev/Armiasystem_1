import { PlanetCanvas } from "@/components/PlanetCanvas";
import { SmoothScroll } from "@/components/SmoothScroll";
import { Reveal } from "@/components/Reveal";
import { Icon } from "@/components/Icons";
import {
  NAV_LINKS,
  CLIENT_LOGOS,
  SERVICES,
  DASH_BARS,
  DASH_ROWS,
  STATS,
  FOOTER_COLS,
} from "@/lib/site-data";

const btnBase =
  "inline-flex items-center justify-center gap-2 rounded-full border text-[15px] font-semibold whitespace-nowrap transition-all duration-200 hover:-translate-y-0.5";
const btnPrimary = `${btnBase} btn-primary border-transparent px-[22px] py-[13px] text-accent-ink`;
const btnOutline = `${btnBase} border-[var(--line-strong)] bg-white/[0.04] px-[22px] py-[13px] text-ink backdrop-blur-[10px] hover:bg-white/[0.09]`;
const btnGhost =
  "inline-flex items-center rounded-full border border-[var(--line-strong)] bg-white/[0.05] px-[18px] py-[9px] text-[15px] font-semibold text-ink whitespace-nowrap transition-colors hover:bg-white/10";

function Brand() {
  return (
    <a
      href="#top"
      className="inline-flex items-center gap-[9px] text-[19px] font-extrabold uppercase tracking-[0.16em] text-ink"
    >
      <span className="-translate-y-px text-[14px] leading-none text-accent" aria-hidden="true">
        ▲
      </span>
      <span>Armia</span>
    </a>
  );
}

export default function HomePage() {
  const year = new Date().getFullYear();

  return (
    <>
      <SmoothScroll />
      <PlanetCanvas />

      <div id="top" className="relative z-10">
        {/* HERO */}
        <header className="hero-scrim relative flex min-h-screen flex-col">
          <nav
            aria-label="Primary"
            className="mx-auto flex w-full max-w-[1180px] items-center justify-between gap-5 px-5 py-[18px] md:px-6 md:py-[22px]"
          >
            <Brand />
            <div className="hidden items-center gap-[30px] text-[14.5px] font-medium text-muted md:flex">
              {NAV_LINKS.map((link) => (
                <a key={link.label} href={link.href} className="transition-colors hover:text-ink">
                  {link.label}
                </a>
              ))}
            </div>
            <a href="#cta" className={btnGhost}>
              Start a Project
            </a>
          </nav>

          <div className="flex flex-1 -translate-y-[10vh] flex-col items-center justify-center px-6 text-center">
            <Reveal delay={60}>
              <h1 className="max-w-[15ch] text-[clamp(34px,5.2vw,62px)] font-extrabold leading-[1.04] tracking-[-0.03em] [text-shadow:0_2px_50px_rgba(0,0,0,0.55)]">
                Engineering Growth,
                <br />
                Not{" "}
                <em className="not-italic bg-gradient-to-b from-accent to-accent-2 bg-clip-text text-transparent">
                  Complexity
                </em>
              </h1>
            </Reveal>

            <Reveal delay={180}>
              <p className="mt-6 max-w-[560px] text-[clamp(16px,2vw,19px)] leading-[1.6] text-muted [text-shadow:0_1px_24px_rgba(0,0,0,0.55)]">
                Armia Systems delivers full-cycle web and mobile software, dedicated engineering
                teams, and 24/7 cloud infrastructure support — from Chicago to Kochi.
              </p>
            </Reveal>

            <Reveal delay={300}>
              <div className="mt-[38px] flex flex-wrap items-center justify-center gap-[14px]">
                <a href="#cta" className={`${btnPrimary} w-full sm:w-auto`}>
                  Start Your Project
                  <Icon name="arrow" className="h-[17px] w-[17px]" />
                </a>
                <a href="mailto:info@armia.com" className={`${btnOutline} w-full sm:w-auto`}>
                  Book a Consultation
                </a>
              </div>
            </Reveal>
          </div>

          <Reveal delay={420} className="px-6 pb-[clamp(36px,6vw,64px)] text-center">
            <div className="mb-5 text-[12px] font-semibold uppercase tracking-[0.16em] text-muted-2">
              Trusted by global brands &amp; high-growth startups
            </div>
            <div className="flex flex-wrap items-center justify-center gap-[clamp(18px,5vw,56px)]">
              {CLIENT_LOGOS.map((name) => (
                <span
                  key={name}
                  className="select-none text-[15px] font-bold tracking-[0.04em] text-muted-2 opacity-80 transition hover:text-ink hover:opacity-100 sm:text-[17px]"
                >
                  {name}
                </span>
              ))}
            </div>
          </Reveal>
        </header>

        {/* SERVICES */}
        <section
          id="services"
          className="relative z-10 mx-auto max-w-[1180px] px-5 py-[clamp(64px,16vw,110px)] md:px-6 md:py-[clamp(80px,12vw,160px)]"
        >
          <div className="mx-auto mb-[clamp(48px,6vw,80px)] max-w-[680px] text-center">
            <Reveal>
              <span className="mb-[18px] inline-block text-[12px] font-semibold uppercase tracking-[0.18em] text-accent">
                What we build
              </span>
            </Reveal>
            <Reveal delay={80}>
              <h2 className="text-[clamp(30px,4.4vw,50px)] font-extrabold leading-[1.05] tracking-[-0.02em] [text-shadow:0_2px_40px_rgba(0,0,0,0.6)]">
                End-to-end engineering for modern digital businesses
              </h2>
            </Reveal>
            <Reveal delay={160}>
              <p className="mt-[18px] text-[18px] leading-[1.65] text-muted [text-shadow:0_1px_24px_rgba(0,0,0,0.55)]">
                From early-stage MVPs to enterprise platforms, our certified engineers design, ship,
                and operate software built to scale.
              </p>
            </Reveal>
          </div>

          <div className="grid grid-cols-1 gap-[18px] sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((service, idx) => (
              <Reveal key={service.title} delay={idx * 90}>
                <article className="glass-card h-full rounded-[18px] p-[30px] transition-all duration-200 hover:-translate-y-1">
                  <div className="mb-5 inline-flex h-[46px] w-[46px] items-center justify-center rounded-[12px] border border-[rgba(255,100,0,0.24)] bg-[rgba(255,100,0,0.12)] text-accent">
                    <Icon name={service.icon} />
                  </div>
                  <h3 className="mb-2.5 text-[19px] font-bold tracking-[-0.01em]">
                    {service.title}
                  </h3>
                  <p className="text-[15px] leading-[1.6] text-muted">{service.description}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </section>

        {/* SOLUTIONS + STATS */}
        <section
          id="solutions"
          className="relative z-10 mx-auto max-w-[1180px] px-5 py-[clamp(64px,16vw,110px)] md:px-6 md:py-[clamp(80px,12vw,160px)]"
        >
          <div className="grid grid-cols-1 items-center gap-[clamp(36px,6vw,72px)] lg:grid-cols-[1fr_1.05fr]">
            <div className="text-center lg:text-left">
              <Reveal>
                <span className="mb-[18px] inline-block text-[12px] font-semibold uppercase tracking-[0.18em] text-accent">
                  Ready-to-scale solutions
                </span>
              </Reveal>
              <Reveal delay={90}>
                <h2 className="text-[clamp(30px,4.4vw,50px)] font-extrabold leading-[1.05] tracking-[-0.02em] [text-shadow:0_2px_40px_rgba(0,0,0,0.6)]">
                  Ship faster with proven frameworks &amp; global delivery
                </h2>
              </Reveal>
              <Reveal delay={180}>
                <p className="mb-8 mt-[18px] text-[17px] leading-[1.65] text-muted [text-shadow:0_1px_24px_rgba(0,0,0,0.55)]">
                  Accelerate time-to-market using Armia’s pre-built SaaS, marketplace, fintech, and
                  logistics architectures — backed by 15+ years of production engineering.
                </p>
              </Reveal>
              <Reveal delay={270}>
                <a href="#cta" className={btnPrimary}>
                  Explore our solutions
                  <Icon name="arrow" className="h-[17px] w-[17px]" />
                </a>
              </Reveal>
            </div>

            <Reveal delay={160} className="glass-panel dashboard-frame rounded-[26px] p-6">
              <div className="mb-5 flex items-center justify-between">
                <span className="text-[15px] font-bold tracking-[-0.01em]">
                  Delivery · Armia Core
                </span>
                <span className="inline-flex items-center gap-[7px] rounded-full border border-[rgba(255,100,0,0.26)] bg-[rgba(255,100,0,0.12)] px-[11px] py-[5px] text-[12px] font-semibold text-accent">
                  <span
                    className="dash-live-dot h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_8px_#ff6400]"
                    aria-hidden="true"
                  />
                  Global
                </span>
              </div>

              <div
                className="mb-[22px] flex h-[150px] items-end gap-2.5 rounded-[14px] border border-[var(--line)] bg-black/25 p-4"
                aria-hidden="true"
              >
                {DASH_BARS.map((height, idx) => (
                  <div
                    key={idx}
                    className="dash-bar flex-1 rounded-t-[6px] rounded-b-[3px] bg-gradient-to-b from-accent to-[rgba(224,77,0,0.25)]"
                    style={
                      {
                        height: `${height}%`,
                        "--bd": `${idx * 90}ms`,
                      } as React.CSSProperties
                    }
                  />
                ))}
              </div>

              <div className="flex flex-col gap-[14px]">
                {DASH_ROWS.map((row) => (
                  <div
                    key={row.label}
                    className="grid grid-cols-[90px_1fr] items-center gap-[14px] text-[13.5px] text-muted sm:grid-cols-[120px_1fr]"
                  >
                    <span>{row.label}</span>
                    <div className="h-2 overflow-hidden rounded-full bg-white/[0.06]">
                      <div
                        className="dash-fill h-full rounded-full bg-gradient-to-r from-accent-2 to-accent"
                        style={{ "--w": row.width } as React.CSSProperties}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>

          <div className="mt-[clamp(56px,8vw,96px)] grid grid-cols-1 gap-[18px] min-[380px]:grid-cols-2 lg:grid-cols-4">
            {STATS.map((stat, idx) => (
              <Reveal key={stat.label} delay={idx * 80}>
                <div className="rounded-[18px] border border-[var(--line)] bg-[var(--glass)] px-[18px] py-[30px] text-center backdrop-blur-[12px]">
                  <div className="bg-gradient-to-b from-white to-accent bg-clip-text text-[clamp(30px,4vw,44px)] font-extrabold leading-[1.1] tracking-[-0.02em] text-transparent">
                    {stat.value}
                  </div>
                  <div className="mt-2 text-[14px] text-muted">{stat.label}</div>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* CTA + FOOTER */}
        <section
          id="cta"
          className="relative z-10 mx-auto max-w-[1180px] px-5 py-[clamp(64px,16vw,110px)] md:px-6 md:py-[clamp(80px,12vw,160px)]"
        >
          <div className="glass-panel cta-glow mx-auto max-w-[760px] rounded-[26px] px-[22px] py-10 text-center sm:px-[clamp(28px,5vw,64px)] sm:py-[clamp(48px,7vw,80px)]">
            <Reveal delay={60}>
              <span className="mb-[18px] inline-block text-[12px] font-semibold uppercase tracking-[0.18em] text-accent">
                Let’s build together
              </span>
            </Reveal>
            <Reveal delay={140}>
              <h2 className="text-[clamp(30px,4.4vw,50px)] font-extrabold leading-[1.05] tracking-[-0.02em] [text-shadow:0_2px_40px_rgba(0,0,0,0.6)]">
                Turn your product vision into production software
              </h2>
            </Reveal>
            <Reveal delay={220}>
              <p className="mx-auto mb-[34px] mt-[18px] max-w-[520px] text-[17px] leading-[1.65] text-muted">
                Talk directly with our Chicago or Kochi engineering leads. We’ll map your
                architecture, timeline, and dedicated team.
              </p>
            </Reveal>
            <Reveal delay={300}>
              <div className="flex flex-wrap items-center justify-center gap-[14px]">
                <a href="mailto:info@armia.com" className={`${btnPrimary} w-full sm:w-auto`}>
                  Email info@armia.com
                  <Icon name="arrow" className="h-[17px] w-[17px]" />
                </a>
                <a href="tel:+13124236728" className={`${btnOutline} w-full sm:w-auto`}>
                  Call (312) 423-6728
                </a>
              </div>
            </Reveal>
          </div>

          <footer className="mt-[clamp(64px,9vw,110px)] flex flex-col justify-between gap-9 border-t border-[var(--line)] pt-12 sm:flex-row sm:flex-wrap sm:gap-12">
            <div className="max-w-[280px]">
              <Brand />
              <p className="mt-[14px] text-[14.5px] leading-[1.6] text-muted">
                Global IT solutions, custom software engineering, and 24/7 infrastructure support.
              </p>
            </div>
            <div className="flex flex-wrap gap-[clamp(32px,6vw,72px)]">
              {FOOTER_COLS.map((col) => (
                <div key={col.heading}>
                  <h4 className="mb-[14px] text-[12px] font-semibold uppercase tracking-[0.14em] text-muted-2">
                    {col.heading}
                  </h4>
                  <ul className="flex flex-col gap-2.5">
                    {col.links.map((link) => (
                      <li key={link.label}>
                        <a
                          href={link.href}
                          className="text-[14.5px] text-muted transition-colors hover:text-ink"
                        >
                          {link.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </footer>

          <p className="mt-14 text-center text-[13px] text-muted-2">
            © {year} Armia Systems, Inc. — Chicago &amp; Kochi.
          </p>
        </section>
      </div>
    </>
  );
}
