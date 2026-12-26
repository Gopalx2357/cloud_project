import Link from "next/link";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link
      href="/"
      className={`group inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap ${className}`}
    >
      <span className="flex h-8 w-8 items-center justify-center rounded-sm border border-[#F2EEE6]/20 bg-[#1B1B1B] transition-colors group-hover:border-[#FF5722]/60">
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M12 2.5L20.5 7.25V16.75L12 21.5L3.5 16.75V7.25L12 2.5Z"
            stroke="#F2EEE6"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M12 12L20.5 7.25M12 12L3.5 7.25M12 12V21.5"
            stroke="#FF5722"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="12" r="2" fill="#FF5722" />
        </svg>
      </span>
      <span className="font-display text-base font-semibold tracking-[0.14em] uppercase">
        <span className="text-[#F2EEE6]">CLOUD</span>
        <span className="text-[#FF5722]">WISE</span>
      </span>
    </Link>
  );
}
