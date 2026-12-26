"use client";

export function HeroTopology3D() {
  const bars = [26, 44, 34, 62, 78, 52, 92, 68, 48, 36];

  return (
    <div className="cw-panel-elevated relative overflow-hidden p-5 sm:p-6">
      {/* Top telemetry header */}
      <div className="relative z-10 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.22em]">
        <span className="text-[#A6A098]">SYS.TOPOLOGY // 3D</span>
        <span className="inline-flex items-center gap-1.5 text-[#FFB547]">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#FF5722]" />
          LIVE MODEL
        </span>
      </div>

      {/* Subtle ambient glow */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(255,87,34,0.16),transparent_62%)]" />

      {/* 3D Isometric Stage */}
      <div
        className="relative mx-auto my-4 flex h-[320px] items-center justify-center sm:h-[360px]"
        style={{ perspective: "1300px" }}
      >
        {/* Orbiting dashed ring */}
        <div
          className="pointer-events-none absolute h-[250px] w-[250px] rounded-full border border-dashed border-[#F2EEE6]/15 cw-orbit-spin sm:h-[290px] sm:w-[290px]"
          style={{ transform: "rotateX(62deg)" }}
        />

        {/* Animated SVG trace accents */}
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full"
          viewBox="0 0 420 360"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M70 250 L210 180 L350 250"
            stroke="#FF5722"
            strokeWidth="1.2"
            className="cw-trace-line"
          />
          <path
            d="M210 60 L210 300"
            stroke="#FFB547"
            strokeWidth="1"
            strokeOpacity="0.45"
            className="cw-trace-line"
          />
        </svg>

        {/* Isometric stack: outer wrapper floats, inner maintains 3D tilt */}
        <div className="cw-iso-float relative flex items-center justify-center">
          <div
            className="relative h-[195px] w-[195px] sm:h-[225px] sm:w-[225px]"
            style={{
              transformStyle: "preserve-3d",
              transform: "rotateX(56deg) rotateZ(-38deg)",
            }}
          >
            {/* Layer 1: VAULT / RESIDENCY */}
            <div
              className="absolute inset-0 rounded-sm border border-[#F2EEE6]/20 bg-[#151515]/95 p-3 shadow-2xl"
              style={{ transform: "translateZ(-64px)" }}
            >
              <div className="flex h-full flex-col justify-between border border-dashed border-[#FFB547]/40 bg-[#1B1B1B]/75 p-2.5">
                <div className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#FFB547]">
                  VAULT / RESIDENCY
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  <div className="h-2 rounded-[1px] bg-[#FFB547]/45" />
                  <div className="h-2 rounded-[1px] bg-[#FF5722]/55" />
                  <div className="h-2 rounded-[1px] bg-[#F2EEE6]/25" />
                </div>
              </div>
            </div>

            {/* Layer 2: 2x2 COMPUTE GRID */}
            <div
              className="absolute inset-0 grid grid-cols-2 gap-2.5 rounded-sm border border-[#FF5722]/55 bg-[#1D1614]/95 p-3 shadow-[0_0_30px_rgba(255,87,34,0.22)]"
              style={{ transform: "translateZ(0px)" }}
            >
              {[
                { name: "VM-S", rate: "₹4/h", tone: "border-[#F2EEE6]/25 bg-[#242424]" },
                { name: "VM-M", rate: "₹8/h", tone: "border-[#FF5722]/60 bg-[#2E1A13]" },
                { name: "PAAS", rate: "₹6/h", tone: "border-[#FFB547]/55 bg-[#282014]" },
                { name: "VM-L", rate: "₹16/h", tone: "border-[#F2EEE6]/25 bg-[#242424]" },
              ].map((node) => (
                <div
                  key={node.name}
                  className={`flex flex-col justify-between rounded-[2px] border p-2 ${node.tone}`}
                >
                  <span className="font-mono text-[10px] font-semibold text-[#F2EEE6]">
                    {node.name}
                  </span>
                  <span className="font-mono text-[9px] text-[#FFB547]">
                    {node.rate}
                  </span>
                </div>
              ))}
            </div>

            {/* Layer 3: INGRESS BUS */}
            <div
              className="absolute inset-0 flex flex-col justify-between rounded-sm border border-[#F2EEE6]/30 bg-[#F2EEE6]/[0.04] p-3"
              style={{ transform: "translateZ(64px)" }}
            >
              <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.18em] text-[#F2EEE6]">
                <span>INGRESS BUS</span>
                <span className="text-[#FF5722]">24H</span>
              </div>
              <div className="flex h-14 items-end gap-1">
                {bars.map((h, i) => (
                  <div
                    key={i}
                    className="flex-1 rounded-[1px]"
                    style={{
                      height: `${h}%`,
                      background:
                        i === 4 || i === 6
                          ? "#FF5722"
                          : "linear-gradient(180deg,#FFB547,rgba(255,181,71,0.3))",
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom telemetry bar */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-t border-[#F2EEE6]/[0.08] pt-3 font-mono text-[10px] uppercase tracking-[0.16em]">
        <span className="text-[#A6A098]">
          ACTIVE NODE: <span className="text-[#F2EEE6]">ELASTIC COMPUTE</span>
        </span>
        <span className="text-[#FFB547]">SIGNAL: 70% TARGET UTIL</span>
      </div>
    </div>
  );
}
