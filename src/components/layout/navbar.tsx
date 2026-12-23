"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Search, X } from "lucide-react";
import { CommandSearch } from "@/components/layout/command-search";
import { PageContainer } from "@/components/layout/page-container";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { useCompare } from "@/hooks/use-compare";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/", label: "Ranking" },
  { href: "/sebaran", label: "Sebaran" },
  { href: "/bandingkan", label: "Bandingkan" },
  { href: "/metodologi", label: "Metodologi" },
];

export function Navbar() {
  const pathname = usePathname();
  const { selectedSchools } = useCompare();
  const [searchOpen, setSearchOpen] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const isActive = (href: string) => {
    if (href === "/") {
      return pathname === "/" || pathname.startsWith("/sekolah");
    }
    return pathname.startsWith(href);
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border bg-page/95 backdrop-blur-xs">
        <PageContainer>
          <div className="flex h-14 items-center justify-between gap-4">
            <div className="flex items-center gap-8">
              <Link
                href="/"
                className="flex items-center gap-2 text-sm font-semibold tracking-tight text-foreground"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-sm border border-foreground bg-foreground font-mono text-[11px] font-bold text-page">
                  ER
                </span>
                <span>EduRank ID</span>
              </Link>

              <nav
                aria-label="Navigasi utama"
                className="hidden items-center gap-1 md:flex"
              >
                {NAV_ITEMS.map((item) => {
                  const active = isActive(item.href);
                  const isCompare = item.href === "/bandingkan";
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1.5 text-sm transition-colors",
                        active
                          ? "bg-subtle font-medium text-foreground"
                          : "text-secondary hover:bg-subtle/60 hover:text-foreground"
                      )}
                    >
                      <span>{item.label}</span>
                      {isCompare && selectedSchools.length > 0 ? (
                        <span className="rounded-sm bg-accent px-1.5 py-0.5 font-mono text-[10px] font-semibold leading-none text-accent-foreground tabular-nums">
                          {selectedSchools.length}
                        </span>
                      ) : null}
                    </Link>
                  );
                })}
              </nav>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label="Buka pencarian cepat (Ctrl+K)"
                className="inline-flex h-8 items-center gap-2 rounded-sm border border-border bg-surface px-2.5 text-xs text-secondary transition-colors hover:border-foreground/30 hover:text-foreground cursor-pointer"
              >
                <Search className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Cari sekolah...</span>
                <kbd className="hidden rounded-sm border border-border bg-subtle px-1 py-0.5 font-mono text-[10px] text-muted md:inline-block">
                  Ctrl+K
                </kbd>
              </button>

              <ThemeToggle />

              <button
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                aria-expanded={mobileOpen}
                aria-label={mobileOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
                className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-border bg-surface text-foreground md:hidden cursor-pointer"
              >
                {mobileOpen ? (
                  <X className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Menu className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {mobileOpen ? (
            <nav
              aria-label="Navigasi seluler"
              className="border-t border-border py-2 md:hidden"
            >
              <div className="flex flex-col gap-1">
                {NAV_ITEMS.map((item) => {
                  const active = isActive(item.href);
                  const isCompare = item.href === "/bandingkan";
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex items-center justify-between rounded-sm px-3 py-2 text-sm",
                        active
                          ? "bg-subtle font-medium text-foreground"
                          : "text-secondary hover:bg-subtle/60 hover:text-foreground"
                      )}
                    >
                      <span>{item.label}</span>
                      {isCompare && selectedSchools.length > 0 ? (
                        <span className="rounded-sm bg-accent px-1.5 py-0.5 font-mono text-[10px] font-semibold text-accent-foreground tabular-nums">
                          {selectedSchools.length}/3
                        </span>
                      ) : null}
                    </Link>
                  );
                })}
              </div>
            </nav>
          ) : null}
        </PageContainer>
      </header>

      <CommandSearch open={searchOpen} onOpenChange={setSearchOpen} />
    </>
  );
}
