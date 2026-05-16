import { cn } from "@/lib/utils";

type Props = {
  className?: string;
  size?: number;
  glow?: boolean;
};

export function AuraLogo({ className, size = 28, glow = true }: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn(glow && "drop-shadow-[0_0_14px_rgba(200,255,77,0.55)]", className)}
      aria-label="Aura"
    >
      <defs>
        <radialGradient id="aura-grad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#e6ff8f" />
          <stop offset="60%" stopColor="#c8ff4d" />
          <stop offset="100%" stopColor="#98c93a" />
        </radialGradient>
      </defs>
      <circle
        cx="20"
        cy="20"
        r="13"
        stroke="url(#aura-grad)"
        strokeWidth="2.5"
        fill="none"
      />
      <circle cx="20" cy="20" r="4" fill="url(#aura-grad)" />
    </svg>
  );
}

export function AuraWordmark({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <AuraLogo size={22} />
      <span className="font-semibold tracking-tight text-[15px]">aura</span>
    </div>
  );
}
