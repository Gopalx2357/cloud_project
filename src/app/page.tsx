import Link from "next/link";
import {
  Activity,
  ArrowRight,
  ChartColumn,
  Cpu,
  Database,
  GitCompareArrows,
  Layers,
  Lock,
  Scale,
  Server,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { HeroTopology3D } from "@/components/HeroTopology3D";
import { Eyebrow } from "@/components/UiPrimitives";
import { analyzeWorkload } from "@/lib/engine";
import { WORKLOAD_TEMPLATES } from "@/lib/presets";
import { formatINR } from "@/lib/format";

export default function HomePage() {
  const biteRush = WORKLOAD_TEMPLATES.find((t) => t.id === "food-delivery")!.workload;
  const preview = analyzeWorkload(biteRush, { instanceType: "vm-small" });
  const maxTotal = Math.max(...preview.models.map((m) => m.total), 1);

  const pipeline = [
    "01 · WORKLOAD PROFILE",
    "02 · RULE ENGINE",
    "03 · ABES RATE LEDGER",
    "04 · 24H ELASTICITY LAB",
    "05 · OPTIMAL STRATEGY",
  ];

  const howSteps = [
    {
      num: "01",
      title: "Describe Workload",
      desc: "Start from a template, type plain English, or dial in 24-hour RPS traffic, storage, egress, and residency constraints.",
      icon: Sparkles,
    },
    {
      num: "02",
      title: "Transparent Rules",
      desc: "Twelve deterministic rules score IaaS, PaaS, SaaS and Public, Private, Hybrid, or Community deployment with zero black boxes.",
      icon: Scale,
    },
    {
      num: "03",
      title: "Five-Way Costing",
      desc: "Compare On-Demand IaaS, Reserved IaaS, PaaS, SaaS, On-Premise CapEx, 48-month break-even, and Mixed capacity.",
      icon: ChartColumn,
    },
    {
      num: "04",
      title: "Simulate Elasticity",
      desc: "Play back 24 hours of autoscaling with real boot delays to catch SLA breach hours and quantify idle waste.",
      icon: Activity,
    },
  ];

  return (
    <div className="min-h-screen bg-[#101010] text-[#F2EEE6]">
      <SiteHeader />

      {/* Hero Section */}
      <section className="cw-grid-bg border-b border-[#F2EEE6]/[0.08]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-5 py-16 sm:px-8 lg:grid-cols-12 lg:py-24">
          <div className="lg:col-span-6">
            <Eyebrow>CLOUD INFRASTRUCTURE INTELLIGENCE</Eyebrow>
            <h1 className="cw-text-metallic mt-5 font-display text-4xl font-semibold leading-[1.03] tracking-tight sm:text-6xl">
              Your workload.
              <br />
              The right cloud.
              <br />
              <span className="text-[#FF5722]">The smartest cost.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-[#A6A098] sm:text-lg">
              Model your infrastructure, compare cloud economics, and discover
              the optimal deployment strategy — before spending a single rupee.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href="/advisor"
                className="inline-flex items-center gap-2 rounded-sm bg-[#FF5722] px-5 py-3 text-sm font-medium text-[#101010] transition-colors hover:bg-[#FF7043]"
              >
                <span>Analyze My Workload</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/simulator"
                className="inline-flex items-center gap-2 rounded-sm border border-[#F2EEE6]/20 bg-[#191919] px-5 py-3 text-sm font-medium text-[#F2EEE6] transition-colors hover:border-[#F2EEE6]/40"
              >
                <span>Explore The Simulator</span>
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-3 gap-6 border-t border-[#F2EEE6]/[0.08] pt-6">
              <div>
                <div className="font-display text-2xl font-semibold text-[#F2EEE6] tabular-nums">
                  5
                </div>
                <div className="mt-1 text-xs text-[#A6A098]">
                  Cost Models Compared
                </div>
              </div>
              <div>
                <div className="font-display text-2xl font-semibold text-[#FFB547] tabular-nums">
                  24h
                </div>
                <div className="mt-1 text-xs text-[#A6A098]">
                  Elasticity Simulation
                </div>
              </div>
              <div>
                <div className="font-display text-2xl font-semibold text-[#FF5722] tabular-nums">
                  12
                </div>
                <div className="mt-1 text-xs text-[#A6A098]">
                  Transparent Rules
                </div>
              </div>
            </div>

            <p className="mt-5 font-mono text-[11px] text-[#736E68]">
              Powered by the fictional ABES Cloud rate card. All costs are simulated.
            </p>
          </div>

          <div className="lg:col-span-6">
            <HeroTopology3D />
          </div>
        </div>

        {/* Bottom Pipeline Strip */}
        <div className="border-t border-[#F2EEE6]/[0.08] bg-[#141414]">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-4 font-mono text-[11px] uppercase tracking-[0.16em] sm:px-8">
            {pipeline.map((step, idx) => (
              <div key={step} className="flex items-center gap-3">
                <span
                  className={
                    idx === pipeline.length - 1
                      ? "text-[#FFB547]"
                      : "text-[#A6A098]"
                  }
                >
                  {step}
                </span>
                {idx < pipeline.length - 1 && (
                  <span className="hidden text-[#FF5722]/60 md:inline">
                    ───►
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How CloudWise Works */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <Eyebrow>HOW CLOUDWISE WORKS</Eyebrow>
        <h2 className="mt-3 max-w-2xl font-display text-3xl font-semibold tracking-tight text-[#F2EEE6] sm:text-4xl">
          From raw traffic assumptions to boardroom-ready cloud economics.
        </h2>
        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {howSteps.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.num} className="cw-panel flex flex-col justify-between p-6">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-[#FFB547]">
                      {s.num}
                    </span>
                    <span className="flex h-8 w-8 items-center justify-center rounded-sm border border-[#FF5722]/30 bg-[#241612]">
                      <Icon className="h-4 w-4 text-[#FF5722]" />
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-lg font-semibold text-[#F2EEE6]">
                    {s.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#A6A098]">
                    {s.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Service Models & Deployment Models */}
      <section className="border-y border-[#F2EEE6]/[0.08] bg-[#141414]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-5 py-20 sm:px-8 lg:grid-cols-2">
          <div>
            <Eyebrow>SERVICE MODELS</Eyebrow>
            <h2 className="mt-3 font-display text-2xl font-semibold text-[#F2EEE6] sm:text-3xl">
              Match responsibility to team velocity.
            </h2>
            <div className="mt-7 space-y-3.5">
              {[
                {
                  icon: Cpu,
                  title: "IaaS — Virtual Machines",
                  badge: "₹4 / ₹8 / ₹16 per hr",
                  desc: "Small (100 RPS), Medium (200 RPS), Large (400 RPS), with 40% Reserved discounts for steady fleets.",
                },
                {
                  icon: Layers,
                  title: "PaaS — Managed App Units",
                  badge: "₹6 per hr · 150 RPS",
                  desc: "Zero OS patching, managed TLS & routing, and elastic autoscaling tailored for web apps and burst APIs.",
                },
                {
                  icon: Zap,
                  title: "SaaS — Per-Seat Subscription",
                  badge: "₹150 / user / month",
                  desc: "Turnkey off-the-shelf software for lean teams who prefer predictable seat pricing over infrastructure.",
                },
              ].map((m) => {
                const Icon = m.icon;
                return (
                  <div key={m.title} className="cw-panel flex gap-4 p-5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-[#FF5722]/35 bg-[#241612]">
                      <Icon className="h-5 w-5 text-[#FF5722]" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-base font-semibold text-[#F2EEE6]">
                          {m.title}
                        </h3>
                        <span className="rounded-[2px] border border-[#FFB547]/30 bg-[#FFB547]/10 px-2 py-0.5 font-mono text-[10px] text-[#FFB547]">
                          {m.badge}
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm text-[#A6A098]">{m.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <Eyebrow>DEPLOYMENT MODELS</Eyebrow>
            <h2 className="mt-3 font-display text-2xl font-semibold text-[#F2EEE6] sm:text-3xl">
              Place data where governance requires.
            </h2>
            <div className="mt-7 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {[
                {
                  icon: Server,
                  title: "Public Cloud",
                  desc: "Maximum elasticity and pay-per-hour compute with zero campus CapEx lock-in.",
                },
                {
                  icon: Lock,
                  title: "Private Cloud",
                  desc: "Strict on-campus residency for predictable, regulated institutional workloads.",
                },
                {
                  icon: GitCompareArrows,
                  title: "Hybrid Cloud",
                  desc: "Sensitive records remain on campus while peak traffic bursts onto public nodes.",
                },
                {
                  icon: ShieldCheck,
                  title: "Community Cloud",
                  desc: "Shared consortium infrastructure pooling governance and costs across peer organizations.",
                },
              ].map((d) => {
                const Icon = d.icon;
                return (
                  <div key={d.title} className="cw-panel p-5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-sm border border-[#FFB547]/30 bg-[#221D14]">
                      <Icon className="h-4 w-4 text-[#FFB547]" />
                    </div>
                    <h3 className="mt-4 font-display text-base font-semibold text-[#F2EEE6]">
                      {d.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#A6A098]">
                      {d.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Live Previews */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Cost Matrix Preview */}
          <div className="cw-panel-elevated flex flex-col justify-between p-6 lg:col-span-7">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Eyebrow>LIVE COST INTELLIGENCE PREVIEW</Eyebrow>
                <Link
                  href="/costs"
                  className="font-mono text-xs text-[#FF8A65] transition-colors hover:text-[#FF5722]"
                >
                  Open Full Matrix →
                </Link>
              </div>
              <h3 className="mt-3 font-display text-xl font-semibold text-[#F2EEE6]">
                BiteRush Delivery — 5-Model Monthly Comparison
              </h3>
              <p className="mt-1 font-mono text-xs text-[#736E68]">
                {biteRush.users.toLocaleString("en-IN")} users · {preview.peakRps}{" "}
                RPS peak · {biteRush.storageGb} GB storage · {biteRush.transferGb}{" "}
                GB transfer
              </p>

              <div className="mt-6 space-y-4">
                {preview.models.map((model) => {
                  const pct = Math.max(
                    4,
                    Math.round((Math.log10(model.total) / Math.log10(maxTotal)) * 100)
                  );
                  return (
                    <div key={model.id}>
                      <div className="mb-1.5 flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <span className="text-[#F2EEE6]">{model.name}</span>
                          {model.isCheapest && (
                            <span className="rounded-[2px] border border-[#FF5722]/40 bg-[#FF5722]/15 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-[#FF8A65]">
                              LOWEST
                            </span>
                          )}
                        </div>
                        <span className="font-mono text-xs text-[#F2EEE6] tabular-nums">
                          {formatINR(model.total)}/mo
                        </span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-[2px] bg-[#141414]">
                        <div
                          className="h-full rounded-[2px]"
                          style={{
                            width: `${pct}%`,
                            background: model.isCheapest
                              ? "linear-gradient(90deg, #FF5722, #FFB547)"
                              : "linear-gradient(90deg, #4A4642, #736E68)",
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="mt-6 border-t border-[#F2EEE6]/[0.08] pt-3 font-mono text-[11px] text-[#736E68]">
              Log-scaled bars compare ₹{preview.cheapestModel.total.toLocaleString("en-IN")} to ₹{preview.highestModel.total.toLocaleString("en-IN")}/mo clearly.
            </div>
          </div>

          {/* Elasticity Preview */}
          <div className="cw-panel-elevated flex flex-col justify-between p-6 lg:col-span-5">
            <div>
              <Eyebrow>ELASTICITY LAB PREVIEW</Eyebrow>
              <h3 className="mt-3 font-display text-xl font-semibold text-[#F2EEE6]">
                Fixed Peak vs. Elastic Scaling
              </h3>
              <p className="mt-1 font-mono text-xs text-[#FFB547]">
                ceil(RPS / (cap × 0.70)) · 1h scale-up delay
              </p>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-sm border border-[#F2EEE6]/[0.08] bg-[#141414] p-3.5">
                  <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#736E68]">
                    Monthly Savings
                  </div>
                  <div className="mt-1 font-display text-xl font-semibold text-[#FFB547] tabular-nums">
                    {formatINR(preview.elasticity.elasticitySavings)}
                  </div>
                </div>
                <div className="rounded-sm border border-[#FF5722]/35 bg-[#241612] p-3.5">
                  <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#FF8A65]">
                    SLA Breach Hrs
                  </div>
                  <div className="mt-1 font-display text-xl font-semibold text-[#FF5722] tabular-nums">
                    {preview.elasticity.slaBreachHours.length} hrs
                  </div>
                </div>
              </div>

              {/* 24-bar hourly histogram */}
              <div className="mt-6 rounded-sm border border-[#F2EEE6]/[0.08] bg-[#121212] p-3">
                <div className="flex h-28 items-end gap-[3px]">
                  {preview.elasticity.rows.map((row) => {
                    const heightPct = Math.max(
                      8,
                      Math.round((row.rps / Math.max(preview.peakRps, 1)) * 100)
                    );
                    return (
                      <div
                        key={row.hour}
                        title={`${row.label}: ${row.rps} RPS${row.breach ? " (SLA Breach)" : ""}`}
                        className="flex-1 rounded-[1px] transition-opacity hover:opacity-80"
                        style={{
                          height: `${heightPct}%`,
                          backgroundColor: row.breach ? "#FF5722" : "#3B3835",
                        }}
                      />
                    );
                  })}
                </div>
                <div className="mt-2 flex justify-between font-mono text-[9px] text-[#736E68]">
                  <span>00:00</span>
                  <span>06:00</span>
                  <span>12:00</span>
                  <span>18:00</span>
                  <span>23:00</span>
                </div>
              </div>
            </div>

            <Link
              href="/simulator"
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-sm bg-[#FF5722] px-4 py-2.5 text-sm font-medium text-[#101010] transition-colors hover:bg-[#FF7043]"
            >
              <span>Launch Interactive 24-Hour Playback</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Engineering Highlights + CTA */}
      <section className="border-t border-[#F2EEE6]/[0.08] bg-[#141414]">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {[
              {
                icon: Database,
                title: "Persistent Scenarios",
                desc: "Save, share, edit, delete, and compare workload models across dedicated shareable URLs via REST API storage.",
              },
              {
                icon: Scale,
                title: "Zero Black-Box Recommendations",
                desc: "Every recommendation lists exact triggered rule IDs (S1–S8, D1–D4), scoring points, trade-offs, and alternatives.",
              },
              {
                icon: ChartColumn,
                title: "Bonus Engineering Included",
                desc: "48-month On-Premise break-even curve, Mixed Reserved + On-Demand optimizer, PDF report export, and plain-English parsing.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="border-l border-[#FF5722]/40 pl-5"
                >
                  <Icon className="h-5 w-5 text-[#FFB547]" />
                  <h3 className="mt-3 font-display text-lg font-semibold text-[#F2EEE6]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#A6A098]">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-16 rounded-sm border border-[#F2EEE6]/15 bg-gradient-to-br from-[#221915] via-[#1A1A1A] to-[#151515] p-8 sm:p-12">
            <Eyebrow>ABES CLOUD HACKATHON 2026</Eyebrow>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-[#F2EEE6] sm:text-4xl">
              Every workload has an optimal cloud.
            </h2>
            <p className="mt-3 max-w-xl text-sm text-[#A6A098] sm:text-base">
              Run a full assessment in under 60 seconds — no sign-up required.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/advisor"
                className="inline-flex items-center gap-2 rounded-sm bg-[#FF5722] px-5 py-3 text-sm font-medium text-[#101010] transition-colors hover:bg-[#FF7043]"
              >
                <span>Analyze My Workload</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/overview"
                className="inline-flex items-center gap-2 rounded-sm border border-[#F2EEE6]/20 bg-[#191919] px-5 py-3 text-sm font-medium text-[#F2EEE6] transition-colors hover:border-[#F2EEE6]/40"
              >
                <span>Open Dashboard</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
