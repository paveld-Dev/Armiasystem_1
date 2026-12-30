// PlanetCanvas, VolumetricStage & HeroStack kept for later reuse; not mounted.
import { FlipWords } from "@/components/FlipWords";
import { BackgroundCubesGrid } from "@/components/ui/background-cubes-grid";
import { ServicesCarousel } from "@/components/ServicesCarousel";
import { ExecutionProcess } from "@/components/ExecutionProcess";
import HeroParallaxDemo from "@/components/hero-parallax-demo";
import FocusText from "@/components/ui/focus-text";
import { SmoothScroll } from "@/components/SmoothScroll";
import { Reveal } from "@/components/Reveal";
import { Icon } from "@/components/Icons";
import {
  NAV_LINKS,
  CLIENT_LOGOS,
  STATS,
  DETAILED_SERVICES,
  PROCESS_STEPS,
  POST_LAUNCH,
  SOLUTIONS,
  OFFICES,
  FOOTER_NAV,
} from "@/lib/site-data";

export default function HomePage() {
  const year = new Date().getFullYear();

  return (
    <>
      <SmoothScroll />

      <div id="top" className="relative z-10">
        {/* HERO */}
        <header className="relative flex min-h-screen flex-col justify-between bg-[#0e0a07] arch-grid-dark overflow-hidden">
          <BackgroundCubesGrid
            variant="perspective"
            backgroundColor="#080706"
            baseColor="#1e1814"
            waveColor="#ff6400"
            amplitude={0.28}
            className="z-0"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[1]"
            style={{
              background:
                "radial-gradient(ellipse 62% 58% at 50% 48%, rgba(8, 7, 6, 0.78) 0%, rgba(8, 7, 6, 0.45) 55%, rgba(8, 7, 6, 0) 100%)",
            }}
          />
          <nav
            aria-label="Primary"
            className="relative z-10 mx-auto flex w-full max-w-[1440px] items-center justify-between gap-5 px-6 py-6 md:px-12"
          >
            <a
              href="#top"
              aria-label="Armia Systems home"
              className="inline-flex items-center"
            >
              <img src="/logo.svg" alt="Armia Systems" className="h-14 w-auto md:h-16" />
            </a>

            <div className="hidden items-center gap-8 text-[13px] font-semibold uppercase tracking-[0.06em] text-[#d6cac0] md:flex">
              {NAV_LINKS.map((link) => (
                <a key={link.label} href={link.href} className="transition-colors hover:text-[#ff6400]">
                  {link.label}
                </a>
              ))}
            </div>

            <a
              href="#footer"
              className="inline-flex items-center gap-2 rounded-lg border border-[#ff6400] bg-[#ff6400] px-4 py-2 text-[12px] font-bold uppercase tracking-[0.06em] text-[#0a0a0a] transition-colors hover:bg-[#ff7f2a]"
            >
              Start a Project
            </a>
          </nav>

          <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col items-center justify-center px-6 py-12 text-center md:px-12">
            <div className="mx-auto flex max-w-4xl flex-col items-center">
              <Reveal delay={60}>
                <FocusText
                  inlineHero
                  className="text-center"
                  text={"Engineering\nGrowth,\nNot Complexity."}
                  revealDuration={1.4}
                  characterStagger={0.03}
                  blurAmount={14}
                  showReplayButton={false}
                />
              </Reveal>

              <Reveal delay={110}>
                <p className="mt-5 text-[clamp(16px,1.8vw,19px)] leading-[1.55] text-[#d6cac0]">
                  <FlipWords />
                </p>
              </Reveal>

              <Reveal delay={160}>
                <p className="mx-auto mt-6 max-w-[560px] text-[clamp(16px,1.8vw,19px)] leading-[1.55] text-[#d6cac0]">
                  Full-cycle web &amp; mobile software development, dedicated engineering teams, and
                  24/7 cloud infrastructure support — from Chicago to Kochi since 2004.
                </p>
              </Reveal>

              <Reveal delay={260}>
                <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                  <a
                    href="#footer"
                    className="inline-flex items-center gap-2 rounded-lg bg-[#ff6400] px-6 py-3.5 text-[13px] font-bold uppercase tracking-[0.06em] text-[#0a0a0a] transition-colors hover:bg-[#ff7f2a]"
                  >
                    Start Your Project
                    <Icon name="arrow" className="h-4 w-4" />
                  </a>
                  <a
                    href={`mailto:${OFFICES.email}`}
                    className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-[#0a0a0a]/60 px-6 py-3.5 text-[13px] font-bold uppercase tracking-[0.06em] text-[#f7ede4] transition-colors hover:border-[#ff6400] hover:text-[#ff6400]"
                  >
                    Book a Consultation
                  </a>
                </div>
              </Reveal>
            </div>
          </div>

          {/* Awards row hidden until real award logos are confirmed */}
        </header>

        {/* [02] WHO WE ARE (Cream #f2efe9) */}
        <section
          id="who-we-are"
          className="relative bg-[#f6f1e7]/72 text-[#0a0a0a] arch-grid-light backdrop-blur-[2px]"
        >
          <div className="sticky top-0 z-10 w-full bg-[#f6f1e7]/90 backdrop-blur-sm">
            <div className="mx-auto max-w-[1440px] px-6 pb-8 pt-16 md:px-12 md:pb-10 md:pt-24">
              <Reveal>
                <h2 className="scroll-slide-left max-w-[20ch] text-[clamp(30px,5vw,58px)] font-black uppercase leading-[0.98] tracking-[-0.03em]">
                  We build software systems that let teams scale faster.
                </h2>
              </Reveal>

              <div className="mt-8 grid gap-10 md:grid-cols-2">
                <div />
                <Reveal delay={100}>
                  <blockquote className="max-w-[460px] text-[20px] font-medium leading-[1.45] text-[#0a0a0a]">
                    &ldquo;For over two decades, Armia Systems has partnered with startups and global
                    enterprises to ship reliable software, dedicated teams, and always-on cloud
                    infrastructure.&rdquo;
                  </blockquote>
                  <div className="mt-4 mono-tag text-[#0a0a0a]/60">
                    Chicago, IL &amp; Kochi, India · Founded 2004
                  </div>
                </Reveal>
              </div>
            </div>
          </div>

          <div className="mx-auto max-w-[1440px] px-6 pb-20 md:px-12 md:pb-28">
            {/* Visual anchor image panel scrolls smoothly under the sticky text */}
            <div className="clip-reveal relative z-0 mt-10 aspect-[16/9] w-full border border-[#0a0a0a]/15 bg-[#0e0a07]">
              <img
                src="/images/who-we-are.jpg"
                alt="Abstract glass-and-light engineering workspace with warm orange light streaks across a dark floor"
                className="clip-reveal-img h-full w-full object-cover"
              />
            </div>

            {/* Stepped bar-chart metrics */}
            <div className="mt-20 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:items-end">
              {STATS.map((stat, idx) => (
                <Reveal key={stat.label} delay={idx * 80}>
                  <div className="border-t border-[#0a0a0a]/15 pt-6">
                    <div className="text-[clamp(36px,4vw,52px)] font-black leading-none tracking-[-0.03em]">
                      {stat.value}
                    </div>
                    <div className="mt-2 mono-tag text-[#0a0a0a]/65">{stat.label}</div>
                    <div className="mt-6 flex flex-col gap-1.5" aria-hidden="true">
                      {Array.from({ length: stat.bars }).map((_, b) => {
                        const isFilled = b >= stat.bars - stat.filled;
                        return (
                          <div
                            key={b}
                            className={`h-2.5 w-full ${
                              isFilled ? "bg-[#0a0a0a]" : "bg-[#0a0a0a]/15"
                            }`}
                          />
                        );
                      })}
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* [03] WHAT WE OFFER (Black #0a0a0a) */}
        <section
          id="services"
          className="bg-[#0a0a0a]/78 py-20 text-[#f7ede4] arch-grid-dark backdrop-blur-[2px] md:py-28"
        >
          <div className="mx-auto max-w-[1440px] px-6 md:px-12">
            <Reveal>
              <h2 className="max-w-[18ch] text-[clamp(30px,5vw,58px)] font-black uppercase leading-[0.98] tracking-[-0.03em]">
                The services that power digital products.
              </h2>
            </Reveal>

            <div className="mt-4">
              <ServicesCarousel />
            </div>

            <div className="mt-16 flex flex-col items-start justify-between gap-6 border-t border-white/15 pt-10 md:flex-row md:items-center">
              <h3 className="text-[clamp(24px,3vw,36px)] font-black uppercase leading-none tracking-[-0.02em]">
                Build what&apos;s holding you back.
              </h3>
              <a
                href="#footer"
                className="inline-flex items-center gap-4 rounded-lg border border-white/20 bg-white/[0.04] px-6 py-4 mono-tag text-[#f7ede4] transition-colors hover:border-[#ff6400] hover:bg-[#ff6400] hover:text-[#0a0a0a]"
              >
                <span>Request a quote</span>
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-sm bg-[#ff6400] text-[#0a0a0a]">
                  →
                </span>
              </a>
            </div>
          </div>
        </section>

        {/* SELECTED WORK: WEB, MOBILE & DASHBOARDS PARALLAX */}
        <section
          id="projects"
          className="border-t border-white/10 bg-[#0a0a0a] text-[#f7ede4]"
        >
          <HeroParallaxDemo />
        </section>

        {/* [04] HOW IT WORKS (#080706) */}
        <section
          id="how-it-works"
          className="border-t border-white/10 bg-[#080706] text-[#f7ede4]"
        >
          <div className="mx-auto max-w-[1440px] px-6 py-20 md:px-12 md:py-28">
            <div>
              <Reveal>
                <h2 className="text-[clamp(30px,5vw,58px)] font-black uppercase leading-[0.98] tracking-[-0.03em] text-[#f7ede4]">
                  Lightning-quick execution.
                </h2>
                <p className="mt-4 max-w-[460px] text-[17px] leading-[1.5] text-[#d6cac0]">
                  From discovery call to production launch with transparent weekly sprints.
                </p>
              </Reveal>
            </div>

            <ExecutionProcess />

            <div className="mt-14 grid gap-10 border-t border-white/15 pt-12 md:grid-cols-12">
              <div className="md:col-span-5">
                <h3 className="text-[clamp(24px,3vw,34px)] font-black uppercase leading-[1.05] tracking-[-0.02em] text-[#f7ede4]">
                  What happens post-launch?
                </h3>
              </div>
              <div className="md:col-span-7">
                <p className="text-[20px] font-medium leading-[1.4] text-[#f7ede4]/90">
                  We don&apos;t disappear after deployment. Our teams monitor, optimize, and scale
                  your software 24/7.
                </p>
                <div className="mt-10 grid gap-8 sm:grid-cols-3">
                  {POST_LAUNCH.map((pl) => (
                    <div key={pl.title}>
                      <h4 className="text-[14px] font-bold text-[#f7ede4]">{pl.title}</h4>
                      <p className="mt-2 text-[13px] leading-[1.55] text-[#d6cac0]">
                        {pl.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* [05] SOLUTIONS & DIVISIONS (Cream #ebe7df) */}
        <section
          id="solutions"
          className="border-t border-[#0a0a0a]/10 bg-[#f6f1e7]/72 py-20 text-[#0a0a0a] arch-grid-light backdrop-blur-[2px] md:py-28"
        >
          <div className="mx-auto max-w-[1440px] px-6 md:px-12">
            <Reveal>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="text-[clamp(30px,5vw,58px)] font-black uppercase leading-[0.98] tracking-[-0.03em]">
                    Platforms &amp; Divisions.
                  </h2>
                </div>
                <a
                  href="https://www.armia.com/"
                  target="_blank"
                  rel="noreferrer"
                  className="mono-tag inline-flex min-h-[28px] items-center gap-2 py-1 font-bold hover:text-[#ff6400]"
                >
                  Visit armia.com
                  <span className="inline-block h-2.5 w-2.5 bg-[#ff6400]" />
                </a>
              </div>
            </Reveal>

            <div className="mt-14 grid gap-6 md:grid-cols-3">
              {SOLUTIONS.map((sol, idx) => (
                <Reveal key={sol.tag} delay={idx * 80}>
                  <article className="scroll-card-scale group flex h-full flex-col justify-between border border-[#0a0a0a]/15 bg-[#f2efe9] p-8 transition-transform duration-300 md:hover:-translate-y-1">
                    <div>
                      <div className="clip-reveal mb-5 aspect-[4/3] w-full border border-[#0a0a0a]/15 bg-[#0e0a07]">
                        <img
                          src={`/images/platforms-0${idx + 1}.jpg`}
                          alt={`${sol.title} abstract visual`}
                          className="clip-reveal-img h-full w-full object-cover transition-transform duration-500 md:group-hover:scale-[1.03]"
                        />
                      </div>
                      <div className="mono-tag mb-4 font-bold text-[#9e3800]">{sol.tag}</div>
                      <h3 className="text-[22px] font-black uppercase leading-[1.15] tracking-[-0.02em]">
                        {sol.title}
                      </h3>
                      <p className="mt-4 text-[14.5px] leading-[1.6] text-[#0a0a0a]/75">
                        {sol.description}
                      </p>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* [13] FOOTER (Cream #f2efe9 with giant ARMIA* wordmark) */}
        <footer
          id="footer"
          className="dwell-section border-t border-[#0a0a0a]/15 bg-[#f6f1e7]/72 text-[#0a0a0a] arch-grid-light backdrop-blur-[2px] overflow-x-clip"
        >
          <div className="dwell-sticky mx-auto max-w-[1440px] px-6 pt-20 md:px-12 md:pt-28">
            {/* Top row: newsletter + contact */}
            <div className="grid gap-12 border-b border-[#0a0a0a]/15 pb-14 md:grid-cols-12">
              <div className="md:col-span-4">
                <img src="/logo.svg" alt="Armia Systems Inc." className="mb-4 h-12 w-auto" />
                <h3 className="text-[22px] font-black uppercase tracking-[-0.02em]">
                  Start a Conversation
                </h3>
                <p className="mt-2 max-w-[280px] text-[13.5px] leading-[1.55] text-[#0a0a0a]/70">
                  Full-cycle web, mobile, dedicated teams, and 24/7 cloud infrastructure from
                  Chicago to Kochi.
                </p>
              </div>

              <div className="md:col-span-8">
                <div className="grid gap-6 sm:grid-cols-2">
                  <div>
                    <div className="mono-tag text-[#0a0a0a]/60">{OFFICES.usa.name}</div>
                    <div className="mt-2 text-[14px] font-bold">{OFFICES.usa.company}</div>
                    <div className="mt-1 text-[14px] text-[#0a0a0a]/85">{OFFICES.usa.address}</div>
                    <a
                      href={OFFICES.usa.phoneHref}
                      className="mt-1 inline-flex min-h-[28px] items-center py-1 text-[14px] font-bold text-[#0a0a0a] hover:text-[#d94e00]"
                    >
                      {OFFICES.usa.phone}
                    </a>
                  </div>

                  <div>
                    <div className="mono-tag text-[#0a0a0a]/60">{OFFICES.india.name}</div>
                    <div className="mt-2 text-[14px] font-bold">{OFFICES.india.company}</div>
                    <div className="mt-1 text-[14px] text-[#0a0a0a]/85">
                      {OFFICES.india.address}
                    </div>
                    <a
                      href={OFFICES.india.phoneHref}
                      className="mt-1 inline-flex min-h-[28px] items-center py-1 text-[14px] font-bold text-[#0a0a0a] hover:text-[#d94e00]"
                    >
                      {OFFICES.india.phone}
                    </a>
                  </div>
                </div>

                <div className="mt-8">
                  <a
                    href={`mailto:${OFFICES.email}`}
                    className="inline-block rounded-lg bg-[#ff6400] px-3 py-1.5 text-[clamp(22px,3vw,34px)] font-black uppercase tracking-[-0.02em] text-[#0a0a0a] transition-colors hover:bg-[#ff7f2a]"
                  >
                    {OFFICES.email}
                  </a>
                </div>
              </div>
            </div>

            {/* Nav row */}
            <div className="grid gap-10 py-14 md:grid-cols-12">
              <div className="md:col-span-6">
                <div className="mono-tag mb-4 font-semibold text-[#d94e00]">[NAVIGATION]</div>
                <ul className="flex flex-col gap-1">
                  {FOOTER_NAV.map((item) => (
                    <li key={item.label}>
                      <a
                        href={item.href}
                        className="text-[clamp(26px,3.6vw,44px)] font-black uppercase leading-[1.02] tracking-[-0.03em] transition-colors hover:text-[#ff6400]"
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="md:col-span-3">
                <div className="mono-tag mb-4 font-semibold text-[#d94e00]">[DIVISIONS]</div>
                <ul className="space-y-2 mono-tag text-[#0a0a0a]/80">
                  <li>1.0 &nbsp; iScripts</li>
                  <li>1.1 &nbsp; SupportPRO</li>
                  <li>1.2 &nbsp; Eatyn</li>
                </ul>
              </div>

              <div className="md:col-span-3">
                <div className="mono-tag mb-4 font-semibold text-[#d94e00]">[LEGAL]</div>
                <ul className="space-y-2 mono-tag text-[#0a0a0a]/80">
                  <li>2.0 &nbsp; Privacy Policy</li>
                  <li>2.1 &nbsp; Terms of Service</li>
                  <li>2.2 &nbsp; Security</li>
                </ul>
              </div>
            </div>

            {/* Giant ARMIA* wordmark */}
            <div className="flex flex-col items-start justify-between gap-6 border-t border-[#0a0a0a]/10 pb-8 pt-6 md:flex-row md:items-end">
              <div className="scroll-wordmark-rise clip-reveal text-[clamp(56px,16vw,210px)] font-black uppercase leading-[0.8] tracking-[-0.05em] text-[#0a0a0a] select-none">
                ARMIA<span className="text-[#ff6400]">*</span>
              </div>
              <p className="max-w-[320px] text-[13px] leading-[1.5] text-[#0a0a0a]/85">
                © {year} Armia Systems Inc. All rights reserved. Deerfield, IL &amp; Kochi, India.
              </p>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}
