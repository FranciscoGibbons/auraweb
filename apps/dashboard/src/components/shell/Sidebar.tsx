"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SearchIcon, UsersIcon, GlobeIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { AuraLogo } from "@/components/brand/AuraLogo";

const items = [
  { href: "/search", label: "Buscar", icon: SearchIcon },
  { href: "/leads", label: "Leads", icon: UsersIcon },
  { href: "/sites", label: "Sitios", icon: GlobeIcon },
] as const;

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex h-full w-[220px] shrink-0 flex-col border-r border-ink-700 bg-ink-900/60">
      <div className="flex items-center gap-2.5 px-5 py-5">
        <AuraLogo size={22} />
        <span className="text-[15px] font-semibold tracking-tight">aura</span>
      </div>

      <nav className="flex flex-1 flex-col gap-0.5 px-2 py-2">
        {items.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "group flex items-center gap-2.5 rounded-md px-3 py-2 text-sm text-ink-200 transition-colors hover:bg-ink-800 hover:text-foreground",
                active && "bg-ink-800 text-foreground",
              )}
            >
              <Icon
                className={cn(
                  "size-[16px] text-ink-300 transition-colors",
                  active && "text-[--color-lime-aura]",
                )}
              />
              <span>{label}</span>
              {active && (
                <span
                  aria-hidden
                  className="ml-auto size-1 rounded-full bg-[--color-lime-aura] shadow-[0_0_8px_rgba(200,255,77,0.8)]"
                />
              )}
            </Link>
          );
        })}
      </nav>

      <div className="px-5 py-4 text-xs text-ink-400">
        <span className="font-mono">v0.0.0</span>
      </div>
    </aside>
  );
}
