import { cn } from "@/app/components/ui/utils";

interface VoulganMarkProps {
  className?: string;
}

export function VoulganMark({
  className = "",
}: VoulganMarkProps) {
  return (
    <div
      className={cn(
        "flex h-full w-full items-center justify-center rounded-[32%] border border-white/12 bg-gradient-to-b from-white/[0.08] via-white/[0.03] to-transparent shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_16px_42px_rgba(0,0,0,0.42)]",
        className,
      )}
    >
      <span
        className="select-none bg-gradient-to-b from-white via-white to-[#9f9f9f] bg-clip-text text-transparent"
        style={{
          fontFamily: '"Cormorant Garamond", Georgia, serif',
          fontSize: "72%",
          fontWeight: 700,
          lineHeight: 1,
          letterSpacing: "-0.06em",
          transform: "translateY(-4%) scaleX(0.82)",
          textShadow: "0 0 18px rgba(255,255,255,0.08)",
        }}
      >
        V
      </span>
    </div>
  );
}
