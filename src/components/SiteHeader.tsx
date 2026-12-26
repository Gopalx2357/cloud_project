"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Menu, X } from "lucide-react";
import { Logo } from "./Logo";

const NAV_LINKS = [
  { href: "/overview", label: "Dashboard" },
  { href: "/advisor", label: "Advisor" },
  { href: "/costs", label: "Cost Engine" },
  { href: "/simulator", label: "Elasticity Lab" },
  { href: "/how-we-decide", label: "How We Decide" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-[#F2EEE6]/[0.08] bg-[#101010]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-5 sm:px-8">
        <Logo />

        <nav className="hidden items-center gap-6 lg:flex">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="whitespace-nowrap text-sm text-[#A6A098] transition-colors hover:text-[#F2EEE6]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-4 lg:flex">
          <Link
            href="/scenarios"
            className="whitespace-nowrap text-sm text-[#A6A098] transition-colors hover:text-[#F2EEE6]"
          >
            Scenarios
          </Link>
          <Link
            href="/advisor"
            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-sm bg-[#FF5722] px-4 py-2 text-sm font-medium text-[#101010] transition-colors hover:bg-[#FF7043]"
          >
            <span>Launch Advisor</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <button
          type="button"
          aria-label="Toggle navigation menu"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-[#F2EEE6]/15 bg-[#191919] text-[#F2EEE6] lg:hidden"
        >
          {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-[#F2EEE6]/[0.08] bg-[#141414] px-5 py-4 lg:hidden">
          <div className="flex flex-col gap-3">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="py-1 text-sm text-[#A6A098] hover:text-[#F2EEE6]"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/scenarios"
              onClick={() => setOpen(false)}
              className="py-1 text-sm text-[#A6A098] hover:text-[#F2EEE6]"
            >
              Scenarios
            </Link>
            <Link
              href="/advisor"
              onClick={() => setOpen(false)}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-sm bg-[#FF5722] px-4 py-2.5 text-sm font-medium text-[#101010]"
            >
              Launch Advisor <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
