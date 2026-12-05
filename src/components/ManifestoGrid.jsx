const PILLARS = [
  {
    code: "01",
    tag: "FAST ENTRY",
    title: "Capture. Sort. Ship.",
    desc: "Drop homework in 5 seconds, spot red deadlines immediately, and kill the guessing game.",
  },
  {
    code: "02",
    tag: "ZERO CLUTTER",
    title: "High-Contrast Focus",
    desc: "No bloated menus or nested folders. Only what is due next, grouped by date or class.",
  },
  {
    code: "03",
    tag: "LOCK-IN SPRINTS",
    title: "Audio + Timer Stack",
    desc: "Pair 25-minute countdown sprints with synthesized focus audio to stay off your phone.",
  },
  {
    code: "04",
    tag: "100% LOCAL",
    title: "Private By Default",
    desc: "Zero accounts, zero ads, zero tracking. Every task, rank, and streak lives in your browser.",
  },
];

function AsteriskIcon() {
  return (
    <svg
      className="w-4 h-4 text-[#CEFF00] animate-spin-slow shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      aria-hidden="true"
    >
      <line x1="12" y1="2" x2="12" y2="22" />
      <line x1="2" y1="12" x2="22" y2="12" />
      <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
      <line x1="19.07" y1="4.93" x2="4.93" y2="19.07" />
    </svg>
  );
}

export default function ManifestoGrid() {
  return (
    <section
      aria-label="Study workflow principles"
      className="mt-4 mb-20 md:mb-6 flex flex-col gap-4"
    >
      {/* 4-Card Bento System Principles Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {PILLARS.map((item) => (
          <article
            key={item.code}
            className="hard-card-interactive rounded-md border-2 border-light-outline bg-light-surface-container-lowest hard-shadow p-4 flex flex-col justify-between gap-2.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="bg-[#CEFF00] text-[#0A0A0A] border border-[#0A0A0A] px-1.5 py-0.5 font-mono text-[10px] font-extrabold uppercase">
                {item.code} // {item.tag}
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <h3 className="font-headline text-base font-bold uppercase tracking-tight text-light-on-surface">
                {item.title}
              </h3>
              <p className="font-body text-xs text-light-on-surface-variant leading-relaxed">
                {item.desc}
              </p>
            </div>
          </article>
        ))}
      </div>

      {/* Rotating Asterisk Manifesto Ticker Footer */}
      <footer className="rounded-none md:rounded-md border-2 border-[#0A0A0A] bg-[#0A0A0A] text-white overflow-hidden">
        <div className="flex whitespace-nowrap animate-ticker py-2.5 font-mono text-[11px] font-extrabold tracking-[0.14em] uppercase items-center">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-4 px-2" aria-hidden={dup === 1}>
              <AsteriskIcon />
              <span>WHAT WE RUN ON</span>
              <AsteriskIcon />
              <span className="text-[#CEFF00]">SHIP WORK &gt; SCROLL</span>
              <AsteriskIcon />
              <span>STAY LOCKED IN</span>
              <AsteriskIcon />
              <span className="text-[#45FFEF]">100% LOCALSTORAGE</span>
            </div>
          ))}
        </div>
      </footer>
    </section>
  );
}
