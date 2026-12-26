import { AppShell } from "@/components/AppShell";
import { Eyebrow } from "@/components/UiPrimitives";

const ENDPOINTS = [
  { method: "GET", path: "/health", desc: "Service health probe (HTTP 200 JSON)." },
  { method: "POST", path: "/api/estimate", desc: "Compute full recommendation, 5-model costs & elasticity simulation." },
  { method: "GET", path: "/api/scenarios", desc: "List all persisted scenarios." },
  { method: "POST", path: "/api/scenarios", desc: "Create and persist a new scenario with shareable ID." },
  { method: "GET", path: "/api/scenarios/[id]", desc: "Fetch a single scenario by ID." },
  { method: "PATCH", path: "/api/scenarios/[id]", desc: "Update title or workload and recompute analysis." },
  { method: "DELETE", path: "/api/scenarios/[id]", desc: "Delete a saved scenario." },
  { method: "GET", path: "/api/scenarios/compare", desc: "Compare two scenarios (?a=id1&b=id2)." },
  { method: "POST", path: "/api/parse-workload", desc: "Plain-English workload parser with local fallback." },
];

export default function AboutPage() {
  return (
    <AppShell>
      <div className="border-b border-[#F2EEE6]/[0.08] pb-6">
        <Eyebrow>ARCHITECTURE DOCUMENTATION</Eyebrow>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight md:text-4xl">
          System Architecture & Zero-Cost Cloud Design
        </h1>
      </div>

      {/* Inline SVG Topology */}
      <div className="cw-panel-elevated mt-6 p-6">
        <h2 className="font-display text-lg font-semibold text-[#F2EEE6]">
          Serverless Deployment Topology
        </h2>
        <div className="mt-5 overflow-x-auto">
          <svg
            viewBox="0 0 820 180"
            className="h-auto w-full min-w-[600px]"
            fill="none"
          >
            {/* Box 1: Browser */}
            <rect
              x="20"
              y="40"
              width="200"
              height="100"
              rx="4"
              fill="#191919"
              stroke="rgba(242,238,230,0.2)"
            />
            <text
              x="120"
              y="76"
              textAnchor="middle"
              fill="#FFB547"
              fontFamily="monospace"
              fontSize="11"
            >
              CLIENT LAYER
            </text>
            <text
              x="120"
              y="100"
              textAnchor="middle"
              fill="#F2EEE6"
              fontFamily="sans-serif"
              fontSize="14"
              fontWeight="600"
            >
              Browser / Mobile
            </text>
            <text
              x="120"
              y="120"
              textAnchor="middle"
              fill="#A6A098"
              fontFamily="monospace"
              fontSize="10"
            >
              Instant slider simulation
            </text>

            {/* Arrow 1 */}
            <line
              x1="220"
              y1="90"
              x2="300"
              y2="90"
              stroke="#FF5722"
              strokeWidth="2"
              strokeDasharray="5 4"
            />
            <polygon points="300,90 290,85 290,95" fill="#FF5722" />

            {/* Box 2: Next.js */}
            <rect
              x="305"
              y="30"
              width="225"
              height="120"
              rx="4"
              fill="#241612"
              stroke="#FF5722"
            />
            <text
              x="417"
              y="66"
              textAnchor="middle"
              fill="#FF8A65"
              fontFamily="monospace"
              fontSize="11"
            >
              APP + API LAYER (PAAS)
            </text>
            <text
              x="417"
              y="92"
              textAnchor="middle"
              fill="#F2EEE6"
              fontFamily="sans-serif"
              fontSize="14"
              fontWeight="600"
            >
              Next.js App Router
            </text>
            <text
              x="417"
              y="112"
              textAnchor="middle"
              fill="#A6A098"
              fontFamily="monospace"
              fontSize="10"
            >
              Route Handlers + Rule Engine
            </text>
            <text
              x="417"
              y="129"
              textAnchor="middle"
              fill="#FFB547"
              fontFamily="monospace"
              fontSize="10"
            >
              src/lib/engine.ts
            </text>

            {/* Arrow 2 */}
            <line
              x1="530"
              y1="90"
              x2="605"
              y2="90"
              stroke="#FFB547"
              strokeWidth="2"
              strokeDasharray="5 4"
            />
            <polygon points="605,90 595,85 595,95" fill="#FFB547" />

            {/* Box 3: Storage */}
            <rect
              x="610"
              y="40"
              width="190"
              height="100"
              rx="4"
              fill="#191919"
              stroke="rgba(255,181,71,0.45)"
            />
            <text
              x="705"
              y="76"
              textAnchor="middle"
              fill="#FFB547"
              fontFamily="monospace"
              fontSize="11"
            >
              DATA LAYER
            </text>
            <text
              x="705"
              y="100"
              textAnchor="middle"
              fill="#F2EEE6"
              fontFamily="sans-serif"
              fontSize="14"
              fontWeight="600"
            >
              Scenario Store
            </text>
            <text
              x="705"
              y="120"
              textAnchor="middle"
              fill="#A6A098"
              fontFamily="monospace"
              fontSize="10"
            >
              JSON File / Neon-Ready
            </text>
          </svg>
        </div>
      </div>

      {/* Zero-Cost Proof + 800 Simultaneous Users */}
      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="cw-panel p-6">
          <h2 className="font-display text-lg font-semibold text-[#F2EEE6]">
            Service Model per Layer & Zero-Cost Proof
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-[#A6A098]">
            <li>• Static assets & CDN delivered via edge caching (₹0 free tier).</li>
            <li>• Pure TypeScript engine executes locally in browser for instant UX.</li>
            <li>• Serverless API routes scale to zero when idle.</li>
            <li>• Optional HuggingFace API with card-free deterministic NLP fallback.</li>
          </ul>
        </div>
        <div className="cw-panel p-6">
          <h2 className="font-display text-lg font-semibold text-[#F2EEE6]">
            How CloudWise Handles 800 Simultaneous Users
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-[#A6A098]">
            <li>• All interactive slider math runs client-side with zero backend load.</li>
            <li>• Marketing & docs pages are pre-rendered at build time.</li>
            <li>• Only scenario save/load/delete hits lightweight JSON API routes.</li>
            <li>• Zero session locks or polling loops keep request overhead minimal.</li>
          </ul>
        </div>
      </div>

      {/* REST API Reference */}
      <div className="cw-panel mt-6 overflow-hidden">
        <div className="border-b border-[#F2EEE6]/[0.08] px-5 py-4">
          <h2 className="font-display text-base font-semibold text-[#F2EEE6]">
            REST API Endpoint Reference
          </h2>
        </div>
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#F2EEE6]/[0.08] bg-[#141414] font-mono text-[10px] uppercase tracking-[0.16em] text-[#736E68]">
            <tr>
              <th className="px-5 py-3">Method</th>
              <th className="px-5 py-3">Endpoint</th>
              <th className="px-5 py-3">Description</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F2EEE6]/[0.06]">
            {ENDPOINTS.map((ep) => (
              <tr key={`${ep.method}-${ep.path}`}>
                <td className="px-5 py-3">
                  <span className="rounded-[2px] border border-[#FF5722]/35 bg-[#241612] px-2 py-0.5 font-mono text-[10px] text-[#FF8A65]">
                    {ep.method}
                  </span>
                </td>
                <td className="px-5 py-3 font-mono text-[#FFB547]">{ep.path}</td>
                <td className="px-5 py-3 text-[#A6A098]">{ep.desc}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AppShell>
  );
}
