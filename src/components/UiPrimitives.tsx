import { cn } from "@/lib/format";

export function Eyebrow({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-[#FFB547]",
        className
      )}
    >
      <span className="inline-block h-1.5 w-1.5 rounded-[1px] bg-[#FF5722]" />
      <span>{children}</span>
    </div>
  );
}

export function StatCard({
  label,
  value,
  sublabel,
  accent = "ivory",
}: {
  label: string;
  value: string;
  sublabel?: string;
  accent?: "ivory" | "orange" | "amber" | "red";
}) {
  const valueColor =
    accent === "orange"
      ? "text-[#FF5722]"
      : accent === "amber"
      ? "text-[#FFB547]"
      : accent === "red"
      ? "text-[#FF8A65]"
      : "text-[#F2EEE6]";

  return (
    <div className="cw-panel flex flex-col justify-between p-5">
      <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#736E68]">
        {label}
      </span>
      <div
        className={cn(
          "mt-3 font-display text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl",
          valueColor
        )}
      >
        {value}
      </div>
      {sublabel && (
        <span className="mt-1.5 text-xs text-[#A6A098]">{sublabel}</span>
      )}
    </div>
  );
}
