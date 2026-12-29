import { PlanetCanvas } from "@/components/PlanetCanvas";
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
      <PlanetCanvas />

      <div id="top" className="relative z-10">
        {/* HERO (dark with TrustField behind it) */}
        <header className="relative flex min-h-screen flex-col justify-between bg-[#0a0a0a]/60 arch-grid-dark">
          <nav
            aria-label="Primary"
            className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-5 px-6 py-6 md:px-12"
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
              className="inline-flex items-center gap-2 border border-[#ff6400] bg-[#ff6400] px-4 py-2 text-[12px] font-bold uppercase tracking-[0.06em] text-[#0a0a0a] transition-colors hover:bg-[#ff7f2a]"
            >
              Start a Project
            </a>
          </nav>

          <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-center px-6 py-16 md:px-12">
            <Reveal delay={60}>
              <div className="mono-tag mb-4 text-[#ff6400]">[01] ARMIA SYSTEMS_</div>
              <h1 className="max-w-[14ch] text-[clamp(40px,7vw,92px)] font-black uppercase leading-[0.94] tracking-[-0.03em] text-[#f7ede4] [text-shadow:0_2px_40px_rgba(0,0,0,0.65)]">
                Engineering Growth, Not Complexity.
              </h1>
            </Reveal>

            <Reveal delay={160}>
              <p className="mt-6 max-w-[560px] text-[clamp(16px,1.8vw,19px)] leading-[1.55] text-[#d6cac0] [text-shadow:0_1px_24px_rgba(0,0,0,0.65)]">
                Full-cycle web &amp; mobile software development, dedicated engineering teams, and
                24/7 cloud infrastructure support — from Chicago to Kochi since 2003.
              </p>
            </Reveal>

            <Reveal delay={260}>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href="#footer"
                  className="inline-flex items-center gap-2 bg-[#ff6400] px-6 py-3.5 text-[13px] font-bold uppercase tracking-[0.06em] text-[#0a0a0a] transition-colors hover:bg-[#ff7f2a]"
                >
                  Start Your Project
                  <Icon name="arrow" className="h-4 w-4" />
                </a>
                <a
                  href={`mailto:${OFFICES.email}`}
                  className="inline-flex items-center gap-2 border border-white/25 bg-[#0a0a0a]/60 px-6 py-3.5 text-[13px] font-bold uppercase tracking-[0.06em] text-[#f7ede4] transition-colors hover:border-[#ff6400] hover:text-[#ff6400]"
                >
                  Book a Consultation
                </a>
              </div>
            </Reveal>
          </div>

          {/* TODO: Replace placeholder slots with owner-supplied logo files in public/awards/ */}
          <Reveal delay={300} className="mx-auto w-full max-w-[1440px] px-6 pb-8 text-center md:px-12">
            <div className="mono-tag mb-4 text-[#9e9289]">Awards &amp; recognition</div>
            <div className="mx-auto grid max-w-[420px] grid-cols-2 items-center justify-items-center gap-4 sm:flex sm:max-w-none sm:flex-wrap sm:justify-center sm:gap-x-10 sm:gap-y-4">
              {[0, 1, 2, 3].map((slot) => (
                <div
                  key={slot}
                  aria-hidden="true"
                  className="flex h-11 w-28 items-center justify-center rounded border border-dashed border-white/25 bg-white/[0.03] text-[11px] font-medium uppercase tracking-[0.08em] text-[#9e9289] opacity-70 grayscale transition-all duration-200 hover:opacity-100 hover:grayscale-0"
                >
                  Logo
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delay={340} className="border-t border-white/10 bg-[#0a0a0a]/75">
            <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-6 px-6 py-5 md:px-12">
              <span className="mono-tag text-[#9e9289]">Trusted by</span>
              <div className="flex flex-wrap items-center gap-x-10 gap-y-2 text-[14px] font-bold uppercase tracking-[0.12em] text-[#d6cac0]/80">
                {CLIENT_LOGOS.map((logo) => (
                  <span key={logo}>{logo}</span>
                ))}
              </div>
            </div>
          </Reveal>
        </header>

        {/* [02] WHO WE ARE (Cream #f2efe9) */}
        <section
          id="who-we-are"
          className="bg-[#f2efe9]/70 py-20 text-[#0a0a0a] arch-grid-light backdrop-blur-[2px] md:py-28"
        >
          <div className="mx-auto max-w-[1440px] px-6 md:px-12">
            <Reveal>
              <div className="mono-tag mb-4 text-[#0a0a0a]/70">[02] WHO WE ARE_</div>
              <h2 className="max-w-[20ch] text-[clamp(30px,5vw,58px)] font-black uppercase leading-[0.98] tracking-[-0.03em]">
                We build software systems that let teams scale faster.
              </h2>
            </Reveal>

            <div className="mt-12 grid gap-10 md:grid-cols-2">
              <div />
              <Reveal delay={100}>
                <blockquote className="max-w-[460px] text-[20px] font-medium leading-[1.45] text-[#0a0a0a]">
                  &ldquo;For over two decades, Armia Systems has partnered with startups and global
                  enterprises to ship reliable software, dedicated teams, and always-on cloud
                  infrastructure.&rdquo;
                </blockquote>
                <div className="mt-4 mono-tag text-[#0a0a0a]/60">
                  Chicago, IL &amp; Kochi, India · Founded 2003
                </div>
              </Reveal>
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
              <div className="mono-tag mb-4 text-[#ff6400]">[03] WHAT WE OFFER_</div>
              <h2 className="max-w-[18ch] text-[clamp(30px,5vw,58px)] font-black uppercase leading-[0.98] tracking-[-0.03em]">
                The services that power digital products.
              </h2>
            </Reveal>

            <div className="mt-14 hidden grid-cols-12 border-b border-white/15 pb-3 mono-tag text-[#9e9289] md:grid">
              <div className="col-span-2">[ID]</div>
              <div className="col-span-4">[SERVICE]</div>
              <div className="col-span-6">[WHAT WE DO]</div>
            </div>

            <div className="divide-y divide-white/10">
              {DETAILED_SERVICES.map((svc, idx) => (
                <Reveal key={svc.id} delay={idx * 70}>
                  <div className="grid grid-cols-1 gap-6 py-10 md:grid-cols-12 md:items-start md:py-12">
                    <div className="col-span-2 text-[22px] font-black text-[#ff6400]">
                      {svc.id}
                    </div>
                    <div className="col-span-4 mono-tag pt-1 text-[#d6cac0]">
                      {svc.category}
                    </div>
                    <div className="col-span-6">
                      <h3 className="text-[clamp(20px,2.4vw,28px)] font-black uppercase leading-[1.12] tracking-[-0.02em] text-[#f7ede4]">
                        {svc.headline}
                      </h3>
                      <div className="mt-5 flex flex-wrap gap-2">
                        {svc.tags.map((tag) => (
                          <span
                            key={tag}
                            className="border border-white/15 bg-white/[0.04] px-3 py-1 mono-tag text-[#d6cac0]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>

            <div className="mt-16 flex flex-col items-start justify-between gap-6 border-t border-white/15 pt-10 md:flex-row md:items-center">
              <h3 className="text-[clamp(24px,3vw,36px)] font-black uppercase leading-none tracking-[-0.02em]">
                Build what&apos;s holding you back.
              </h3>
              <a
                href="#footer"
                className="inline-flex items-center gap-4 border border-white/20 bg-white/[0.04] px-6 py-4 mono-tag text-[#f7ede4] transition-colors hover:border-[#ff6400] hover:bg-[#ff6400] hover:text-[#0a0a0a]"
              >
                <span>Request a quote</span>
                <span className="inline-flex h-5 w-5 items-center justify-center bg-[#ff6400] text-[#0a0a0a]">
                  →
                </span>
              </a>
            </div>
          </div>
        </section>

        {/* [04] HOW IT WORKS (Cream #f2efe9) */}
        <section
          id="how-it-works"
          className="bg-[#f2efe9]/70 py-20 text-[#0a0a0a] arch-grid-light backdrop-blur-[2px] md:py-28"
        >
          <div className="mx-auto max-w-[1440px] px-6 md:px-12">
            <div className="grid gap-8 md:grid-cols-12">
              <div className="md:col-span-4">
                <div className="mono-tag text-[#0a0a0a]/70">[04] HOW IT WORKS_</div>
              </div>
              <div className="md:col-span-8">
                <Reveal>
                  <h2 className="text-[clamp(30px,5vw,58px)] font-black uppercase leading-[0.98] tracking-[-0.03em]">
                    Lightning-quick execution.
                  </h2>
                  <p className="mt-4 max-w-[420px] text-[17px] leading-[1.5] text-[#0a0a0a]/75">
                    From discovery call to production launch with transparent weekly sprints.
                  </p>
                </Reveal>
              </div>
            </div>

            <div className="mt-16 grid grid-cols-1 border-t border-[#ff6400] sm:grid-cols-2 lg:grid-cols-4">
              {PROCESS_STEPS.map((item, idx) => (
                <Reveal key={item.step} delay={idx * 70}>
                  <div
                    className="flex h-full flex-col border-b border-r border-[#0a0a0a]/10 bg-[#f2efe9] p-6 md:p-8"
                    style={{ paddingTop: `${28 + idx * 24}px` }}
                  >
                    <div className="mono-tag mb-4 flex items-center gap-2 text-[#0a0a0a]/65">
                      <span
                        className={`inline-block h-1.5 w-1.5 rounded-full ${
                          idx === 0 ? "bg-[#ff6400]" : "bg-[#0a0a0a]/40"
                        }`}
                      />
                      {item.step}
                    </div>
                    <h3 className="text-[18px] font-black uppercase tracking-[-0.01em]">
                      {item.title}
                    </h3>
                    <p className="mt-3 text-[14px] leading-[1.55] text-[#0a0a0a]/70">
                      {item.description}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>

            <div className="mt-20 grid gap-10 border-t border-[#0a0a0a]/15 pt-14 md:grid-cols-12">
              <div className="md:col-span-5">
                <h3 className="text-[clamp(24px,3vw,34px)] font-black uppercase leading-[1.05] tracking-[-0.02em]">
                  What happens post-launch?
                </h3>
              </div>
              <div className="md:col-span-7">
                <p className="text-[20px] font-medium leading-[1.4] text-[#0a0a0a]/85">
                  We don&apos;t disappear after deployment. Our teams monitor, optimize, and scale
                  your software 24/7.
                </p>
                <div className="mt-10 grid gap-8 sm:grid-cols-3">
                  {POST_LAUNCH.map((pl) => (
                    <div key={pl.title}>
                      <h4 className="text-[14px] font-bold">{pl.title}</h4>
                      <p className="mt-2 text-[13px] leading-[1.55] text-[#0a0a0a]/70">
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
          className="border-t border-[#0a0a0a]/10 bg-[#f2efe9]/70 py-20 text-[#0a0a0a] arch-grid-light backdrop-blur-[2px] md:py-28"
        >
          <div className="mx-auto max-w-[1440px] px-6 md:px-12">
            <Reveal>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <div className="mono-tag mb-3 text-[#0a0a0a]/70">[05] SOLUTIONS &amp; PRODUCTS_</div>
                  <h2 className="text-[clamp(30px,5vw,58px)] font-black uppercase leading-[0.98] tracking-[-0.03em]">
                    Platforms &amp; Divisions.
                  </h2>
                </div>
                <a
                  href="https://www.armia.com/"
                  target="_blank"
                  rel="noreferrer"
                  className="mono-tag inline-flex items-center gap-2 font-bold hover:text-[#ff6400]"
                >
                  Visit armia.com
                  <span className="inline-block h-2.5 w-2.5 bg-[#ff6400]" />
                </a>
              </div>
            </Reveal>

            <div className="mt-14 grid gap-6 md:grid-cols-3">
              {SOLUTIONS.map((sol, idx) => (
                <Reveal key={sol.tag} delay={idx * 80}>
                  <article className="flex h-full flex-col justify-between border border-[#0a0a0a]/15 bg-[#f2efe9] p-8">
                    <div>
                      <div className="mono-tag mb-4 text-[#ff6400]">{sol.tag}</div>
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
          className="border-t border-[#0a0a0a]/15 bg-[#f2efe9]/70 pt-20 text-[#0a0a0a] arch-grid-light backdrop-blur-[2px] md:pt-28 overflow-hidden"
        >
          <div className="mx-auto max-w-[1440px] px-6 md:px-12">
            {/* Top row: newsletter + contact */}
            <div className="grid gap-12 border-b border-[#0a0a0a]/15 pb-14 md:grid-cols-12">
              <div className="md:col-span-4">
                <div className="mono-tag mb-4 text-[#0a0a0a]/70">[13] FOOTER_</div>
                <img src="/logo.svg" alt="Armia Systems" className="mb-4 h-12 w-auto md:h-14" />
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
                    <div className="mt-1 text-[13px] text-[#0a0a0a]/75">{OFFICES.usa.address}</div>
                    <a
                      href={OFFICES.usa.phoneHref}
                      className="mt-2 inline-block mono-tag font-bold text-[#0a0a0a] hover:text-[#ff6400]"
                    >
                      {OFFICES.usa.phone}
                    </a>
                  </div>

                  <div>
                    <div className="mono-tag text-[#0a0a0a]/60">{OFFICES.india.name}</div>
                    <div className="mt-2 text-[14px] font-bold">{OFFICES.india.company}</div>
                    <div className="mt-1 text-[13px] text-[#0a0a0a]/75">
                      {OFFICES.india.address}
                    </div>
                    <a
                      href={OFFICES.india.phoneHref}
                      className="mt-2 inline-block mono-tag font-bold text-[#0a0a0a] hover:text-[#ff6400]"
                    >
                      {OFFICES.india.phone}
                    </a>
                  </div>
                </div>

                <div className="mt-8">
                  <a
                    href={`mailto:${OFFICES.email}`}
                    className="inline-block bg-[#ff6400] px-3 py-1.5 text-[clamp(22px,3vw,34px)] font-black uppercase tracking-[-0.02em] text-[#0a0a0a] transition-colors hover:bg-[#ff7f2a]"
                  >
                    {OFFICES.email}
                  </a>
                </div>
              </div>
            </div>

            {/* Nav row */}
            <div className="grid gap-10 py-14 md:grid-cols-12">
              <div className="md:col-span-6">
                <div className="mono-tag mb-4 text-[#0a0a0a]/55">[NAVIGATION]</div>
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
                <div className="mono-tag mb-4 text-[#0a0a0a]/55">[DIVISIONS]</div>
                <ul className="space-y-2 mono-tag text-[#0a0a0a]/80">
                  <li>1.0 &nbsp; iScripts</li>
                  <li>1.1 &nbsp; SupportPRO</li>
                  <li>1.2 &nbsp; Eatyn</li>
                </ul>
              </div>

              <div className="md:col-span-3">
                <div className="mono-tag mb-4 text-[#0a0a0a]/55">[LEGAL]</div>
                <ul className="space-y-2 mono-tag text-[#0a0a0a]/80">
                  <li>2.0 &nbsp; Privacy Policy</li>
                  <li>2.1 &nbsp; Terms of Service</li>
                  <li>2.2 &nbsp; Security</li>
                </ul>
              </div>
            </div>

            {/* Giant ARMIA* wordmark */}
            <div className="flex flex-col items-start justify-between gap-6 border-t border-[#0a0a0a]/10 pb-8 pt-6 md:flex-row md:items-end">
              <div className="text-[clamp(56px,16vw,210px)] font-black uppercase leading-[0.8] tracking-[-0.05em] text-[#0a0a0a] select-none">
                ARMIA<span className="text-[#ff6400]">*</span>
              </div>
              <p className="max-w-[300px] text-[11px] leading-[1.5] text-[#0a0a0a]/60">
                © {year} Armia Systems Inc. All rights reserved. Deerfield, IL &amp; Kochi, India.
              </p>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}
