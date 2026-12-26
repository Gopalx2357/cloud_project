import Link from "next/link";
import { Logo } from "./Logo";

export function SiteFooter() {
  return (
    <footer className="border-t border-[#F2EEE6]/[0.08] bg-[#101010]">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-5 py-8 sm:flex-row sm:items-center sm:px-8">
        <div className="flex flex-wrap items-center gap-3 text-xs text-[#A6A098]">
          <Logo />
          <span className="hidden text-[#F2EEE6]/20 sm:inline">|</span>
          <span>
            Built by <span className="text-[#F2EEE6]">Gopal Yadav</span>{" "}
            <span className="font-mono text-[11px] text-[#736E68]">
              (2500320101180)
            </span>{" "}
            · ABES Cloud (Simulated Rate Card).
          </span>
        </div>
        <div className="flex items-center gap-6 font-mono text-xs text-[#A6A098]">
          <Link
            href="/how-we-decide"
            className="transition-colors hover:text-[#F2EEE6]"
          >
            Rules
          </Link>
          <Link
            href="/about"
            className="transition-colors hover:text-[#F2EEE6]"
          >
            Architecture
          </Link>
          <Link
            href="/health"
            className="transition-colors hover:text-[#FFB547]"
          >
            /health
          </Link>
        </div>
      </div>
    </footer>
  );
}
