"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Activity,
  BookOpen,
  ChartColumn,
  Database,
  GitCompareArrows,
  LayoutDashboard,
  Menu,
  Scale,
  Sparkles,
  X,
} from "lucide-react";
import { Logo } from "./Logo";
import { SiteFooter } from "./SiteFooter";
import { cn } from "@/lib/format";

const APP_NAV = [
  { href: "/overview", label: "Overview", icon: LayoutDashboard },
  { href: "/advisor", label: "Cloud Advisor", icon: Sparkles },
  { href: "/costs", label: "Cost Intelligence", icon: ChartColumn },
  { href: "/simulator", label: "Elasticity Lab", icon: Activity },
  { href: "/scenarios", label: "Saved Scenarios", icon: Database },
  { href: "/compare", label: "Compare Scenarios", icon: GitCompareArrows },
  { href: "/how-we-decide", label: "How We Decide", icon: Scale },
  { href: "/about", label: "Documentation", icon: BookOpen },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-[#101010] text-[#F2EEE6]">
      <header className="sticky top-0 z-50 border-b border-[#F2EEE6]/[0.08] bg-[#101010]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
          <div className="flex items-center gap-4">
            <Logo />
            <span className="hidden font-mono text-[10px] uppercase tracking-[0.2em] text-[#736E68] sm:inline">
              / workspace
            </span>
          </div>

          <button
            type="button"
            aria-label="Toggle navigation menu"
            onClick={() => setDrawerOpen((v) => !v)}
            className="inline-flex items-center gap-2 rounded-sm border border-[#F2EEE6]/15 bg-[#191919] px-3 py-2 font-mono text-xs uppercase tracking-[0.14em] text-[#F2EEE6] transition-colors hover:border-[#FF5722]/50"
          >
            {drawerOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            <span className="hidden sm:inline">Menu</span>
          </button>
        </div>
      </header>

      {/* Slide-over Navigation Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-72 flex-col border-r border-[#F2EEE6]/[0.1] bg-[#141414] p-5 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <Logo />
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setDrawerOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-sm border border-[#F2EEE6]/15 text-[#A6A098] hover:text-[#F2EEE6]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mb-3 font-mono text-[10px] uppercase tracking-[0.22em] text-[#736E68]">
              Workspace Modules
            </div>
            <nav className="flex flex-1 flex-col gap-1">
              {APP_NAV.map((item) => {
                const Icon = item.icon;
                const active =
                  pathname === item.href ||
                  (item.href === "/advisor" && pathname === "/results") ||
                  (item.href === "/scenarios" && pathname.startsWith("/scenario/"));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setDrawerOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-sm px-3 py-2.5 text-sm transition-colors",
                      active
                        ? "border border-[#FF5722]/35 bg-[#241612] text-[#F2EEE6]"
                        : "border border-transparent text-[#A6A098] hover:bg-[#1E1E1E] hover:text-[#F2EEE6]"
                    )}
                  >
                    <Icon
                      className={cn(
                        "h-4 w-4",
                        active ? "text-[#FF5722]" : "text-[#736E68]"
                      )}
                    />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
            <div className="mt-6 rounded-sm border border-[#F2EEE6]/[0.08] bg-[#191919] p-3 font-mono text-[11px] text-[#A6A098]">
              <div className="flex items-center gap-2 text-[#FFB547]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#FF5722]" />
                ABES Cloud Rate Card
              </div>
              <p className="mt-1 text-[10px] text-[#736E68]">
                Simulated INR pricing · 720h/mo
              </p>
            </div>
          </aside>
        </div>
      )}

      <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-8 sm:px-8 sm:py-10">
        {children}
      </main>

      <SiteFooter />
    </div>
  );
}
