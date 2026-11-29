import { useEffect, useState, useRef } from "react";
import { Coins, Users, TrendingUp, Zap, Gift, Shield } from "lucide-react";

// ── Launch date: 2 January 2026, 14:00 IST (UTC+5:30 = 08:30 UTC) ──
// Change this to the actual date if needed.
const LAUNCH_DATE = new Date("2026-01-02T08:30:00.000Z");

const BENEFITS = [
  { icon: Coins,      title: "Daily USDT Rewards",   desc: "Earn passive income every single day — up to $10,000/day at the top level." },
  { icon: Users,      title: "16-Level Referral",     desc: "Build your team across 16 levels. The bigger your network, the more you earn." },
  { icon: TrendingUp, title: "Auto Level Upgrade",    desc: "Your rewards grow automatically as your team expands. No manual steps." },
  { icon: Zap,        title: "Instant Withdrawals",   desc: "Withdraw your earnings anytime, directly to your crypto wallet." },
  { icon: Gift,       title: "One-Time Entry",        desc: "Just $5 USDT to unlock all 16 reward levels. Pay once, earn forever." },
  { icon: Shield,     title: "On-Chain Verified",     desc: "Every payment and reward is verified on BNB Smart Chain. 100% transparent." },
];

function useCountdown() {
  const [timeLeft, setTimeLeft] = useState(getLeft());

  function getLeft() {
    const diff = LAUNCH_DATE - Date.now();
    if (diff <= 0) return null; // launched
    return {
      days:    Math.floor(diff / 86400000),
      hours:   Math.floor((diff % 86400000) / 3600000),
      minutes: Math.floor((diff % 3600000)  / 60000),
      seconds: Math.floor((diff % 60000)    / 1000),
    };
  }

  useEffect(() => {
    const id = setInterval(() => setTimeLeft(getLeft()), 1000);
    return () => clearInterval(id);
  }, []);

  return timeLeft;
}

export default function Launch() {
  const timeLeft = useCountdown();

  // Once timer hits zero this component unmounts (App renders the real site).
  if (!timeLeft) return null;

  return (
    <div className="relative min-h-screen overflow-hidden bg-navy-950 text-slate-100 flex flex-col">

      {/* ── Ambient blobs ── */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-accent-500/20 blur-[120px] animate-pulse" />
        <div className="absolute -right-32 top-1/3 h-80 w-80 rounded-full bg-violet-500/15 blur-[100px] animate-pulse [animation-delay:1s]" />
        <div className="absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-accent-600/15 blur-[90px] animate-pulse [animation-delay:2s]" />
        {/* grid overlay */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,.5) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.5) 1px,transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
      </div>

      {/* ── Floating particles ── */}
      <Particles />

      {/* ── Main content ── */}
      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 py-16 text-center">

        {/* Badge */}
        <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-accent-500/40 bg-accent-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-accent-300 backdrop-blur">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-accent-400" />
          </span>
          Launching Soon
        </span>

        {/* Headline */}
        <h1 className="font-display text-4xl font-bold leading-tight sm:text-5xl md:text-6xl">
          Decentralized
          <br />
          <span className="bg-gradient-to-r from-accent-400 via-sky-300 to-violet-400 bg-clip-text text-transparent">
            World
          </span>
        </h1>
        <p className="mx-auto mt-4 max-w-sm text-sm text-slate-400 sm:text-base">
          The on-chain USDT earning platform goes live in
        </p>

        {/* Countdown */}
        <div className="mt-8 flex items-start justify-center gap-3 sm:gap-5">
          <TimeUnit value={timeLeft.days}    label="Days" />
          <Colon />
          <TimeUnit value={timeLeft.hours}   label="Hours" />
          <Colon />
          <TimeUnit value={timeLeft.minutes} label="Min" />
          <Colon />
          <TimeUnit value={timeLeft.seconds} label="Sec" />
        </div>

        {/* Benefits grid */}
        <div className="mt-14 grid w-full max-w-2xl grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 text-left">
          {BENEFITS.map((b) => (
            <BenefitCard key={b.title} {...b} />
          ))}
        </div>

        {/* Footer note */}
        <p className="mt-10 text-xs text-slate-600">
          Powered by BNB Smart Chain · USDT BEP-20
        </p>
      </div>
    </div>
  );
}

function TimeUnit({ value, label }) {
  return (
    <div className="flex flex-col items-center">
      <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-navy-900/80 backdrop-blur sm:h-20 sm:w-20">
        {/* shine */}
        <div className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-b from-white/5 to-transparent" />
        <span className="font-display text-3xl font-bold tabular-nums sm:text-4xl">
          {String(value).padStart(2, "0")}
        </span>
      </div>
      <span className="mt-1.5 text-[10px] font-medium uppercase tracking-widest text-slate-500">
        {label}
      </span>
    </div>
  );
}

function Colon() {
  return (
    <span className="mt-4 font-display text-2xl font-bold text-slate-600 animate-pulse sm:mt-5 sm:text-3xl">
      :
    </span>
  );
}

function BenefitCard({ icon: Icon, title, desc }) {
  return (
    <div className="group rounded-2xl border border-white/[0.07] bg-navy-900/50 p-4 backdrop-blur transition hover:border-accent-500/30 hover:bg-navy-800/60">
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-500/10 ring-1 ring-accent-500/20 transition group-hover:bg-accent-500/20">
        <Icon className="h-4.5 w-4.5 text-accent-400" />
      </div>
      <p className="mt-3 text-sm font-semibold text-slate-100">{title}</p>
      <p className="mt-1 text-xs leading-relaxed text-slate-500">{desc}</p>
    </div>
  );
}

// Randomly placed floating dots
function Particles() {
  const particles = useRef(
    Array.from({ length: 18 }, (_, i) => ({
      id: i,
      top:   `${Math.random() * 100}%`,
      left:  `${Math.random() * 100}%`,
      size:  Math.random() > 0.5 ? "h-1 w-1" : "h-0.5 w-0.5",
      delay: `${(Math.random() * 4).toFixed(1)}s`,
      dur:   `${(3 + Math.random() * 4).toFixed(1)}s`,
    }))
  );

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {particles.current.map((p) => (
        <span
          key={p.id}
          className={`absolute rounded-full bg-accent-400/40 ${p.size}`}
          style={{
            top: p.top,
            left: p.left,
            animation: `floatDot ${p.dur} ${p.delay} ease-in-out infinite alternate`,
          }}
        />
      ))}
    </div>
  );
}
