import { AppShell } from "@/components/AppShell";
import { Eyebrow } from "@/components/UiPrimitives";
import { CLOUD_RATES } from "@/config/cloudRates";
import { RULE_CATALOG } from "@/lib/engine";
import { formatINR } from "@/lib/format";

export default function HowWeDecidePage() {
  const serviceRules = RULE_CATALOG.filter((r) => r.category === "service");
  const deployRules = RULE_CATALOG.filter((r) => r.category === "deployment");

  return (
    <AppShell>
      <div className="border-b border-[#F2EEE6]/[0.08] pb-6">
        <Eyebrow>TRANSPARENT METHODOLOGY</Eyebrow>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight md:text-4xl">
          How We Decide
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#A6A098]">
          Every CloudWise recommendation is deterministic, reproducible, and
          backed by twelve explicit scoring rules plus a centralized simulated
          INR rate card.
        </p>
      </div>

      {/* Section A: Service Model Rules */}
      <section className="mt-8">
        <h2 className="font-display text-xl font-semibold text-[#F2EEE6]">
          A. Service Model Rules (S1–S8)
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          {serviceRules.map((rule) => (
            <div key={rule.id} className="cw-panel p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="rounded-[2px] bg-[#241612] px-2 py-0.5 font-mono text-xs font-semibold text-[#FF5722]">
                    {rule.id}
                  </span>
                  <span className="font-mono text-xs text-[#FFB547]">
                    {rule.target} (+{rule.points})
                  </span>
                </div>
                {rule.override && (
                  <span className="rounded-[2px] border border-[#FF5722]/45 px-2 py-0.5 font-mono text-[9px] uppercase text-[#FF8A65]">
                    Hard Override
                  </span>
                )}
              </div>
              <code className="mt-2.5 block rounded-[2px] bg-[#121212] px-2.5 py-1.5 font-mono text-[11px] text-[#F2EEE6]">
                {rule.condition}
              </code>
              <p className="mt-2 text-xs text-[#A6A098]">{rule.explanation}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Section B: Deployment Model Rules */}
      <section className="mt-10">
        <h2 className="font-display text-xl font-semibold text-[#F2EEE6]">
          B. Deployment Model Rules (D1–D4)
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          {deployRules.map((rule) => (
            <div key={rule.id} className="cw-panel p-4">
              <div className="flex items-center gap-2">
                <span className="rounded-[2px] bg-[#221D14] px-2 py-0.5 font-mono text-xs font-semibold text-[#FFB547]">
                  {rule.id}
                </span>
                <span className="font-mono text-xs text-[#F2EEE6]">
                  {rule.target} Cloud (+{rule.points})
                </span>
              </div>
              <code className="mt-2.5 block rounded-[2px] bg-[#121212] px-2.5 py-1.5 font-mono text-[11px] text-[#F2EEE6]">
                {rule.condition}
              </code>
              <p className="mt-2 text-xs text-[#A6A098]">{rule.explanation}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Section C: Centralized Rate Card */}
      <section className="mt-10">
        <h2 className="font-display text-xl font-semibold text-[#F2EEE6]">
          C. Centralized ABES Cloud Rate Card (src/config/cloudRates.ts)
        </h2>
        <div className="cw-panel mt-4 overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#F2EEE6]/[0.08] bg-[#141414] font-mono text-[10px] uppercase tracking-[0.16em] text-[#736E68]">
              <tr>
                <th className="px-5 py-3">Resource</th>
                <th className="px-5 py-3">Rate</th>
                <th className="px-5 py-3">Capacity / Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2EEE6]/[0.06] font-mono tabular-nums">
              <tr>
                <td className="px-5 py-3 text-[#F2EEE6]">IaaS VM Small</td>
                <td className="px-5 py-3 text-[#FFB547]">₹4 / hr</td>
                <td className="px-5 py-3 text-[#A6A098]">100 RPS raw</td>
              </tr>
              <tr>
                <td className="px-5 py-3 text-[#F2EEE6]">IaaS VM Medium</td>
                <td className="px-5 py-3 text-[#FFB547]">₹8 / hr</td>
                <td className="px-5 py-3 text-[#A6A098]">200 RPS raw</td>
              </tr>
              <tr>
                <td className="px-5 py-3 text-[#F2EEE6]">IaaS VM Large</td>
                <td className="px-5 py-3 text-[#FFB547]">₹16 / hr</td>
                <td className="px-5 py-3 text-[#A6A098]">400 RPS raw</td>
              </tr>
              <tr>
                <td className="px-5 py-3 text-[#F2EEE6]">Reserved Discount</td>
                <td className="px-5 py-3 text-[#FF5722]">-40%</td>
                <td className="px-5 py-3 text-[#A6A098]">720 hrs/mo committed</td>
              </tr>
              <tr>
                <td className="px-5 py-3 text-[#F2EEE6]">PaaS App Instance</td>
                <td className="px-5 py-3 text-[#FFB547]">₹6 / hr</td>
                <td className="px-5 py-3 text-[#A6A098]">150 RPS raw</td>
              </tr>
              <tr>
                <td className="px-5 py-3 text-[#F2EEE6]">SaaS Subscription</td>
                <td className="px-5 py-3 text-[#FFB547]">₹150 / user / mo</td>
                <td className="px-5 py-3 text-[#A6A098]">Per active seat</td>
              </tr>
              <tr>
                <td className="px-5 py-3 text-[#F2EEE6]">On-Premise Server</td>
                <td className="px-5 py-3 text-[#FFB547]">
                  {formatINR(CLOUD_RATES.onPrem.capexPerServer)} / 36m +{" "}
                  {formatINR(CLOUD_RATES.onPrem.monthlyOpexPerServer)}/mo
                </td>
                <td className="px-5 py-3 text-[#A6A098]">400 RPS raw / server</td>
              </tr>
              <tr>
                <td className="px-5 py-3 text-[#F2EEE6]">Storage / Egress</td>
                <td className="px-5 py-3 text-[#FFB547]">₹2/GB · ₹5/GB</td>
                <td className="px-5 py-3 text-[#A6A098]">Monthly persistent & out</td>
              </tr>
              <tr>
                <td className="px-5 py-3 text-[#F2EEE6]">Elasticity Defaults</td>
                <td className="px-5 py-3 text-[#FFB547]">70% · min 1 · 1h</td>
                <td className="px-5 py-3 text-[#A6A098]">
                  Target util, floor, scale-up delay
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </AppShell>
  );
}
