"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Gift, Wallet, LogIn, Headphones, User, type LucideIcon } from "lucide-react";
import type { MouseEvent } from "react";
import { cn } from "@/lib/utils";
import { T } from "./theme";
import { useFinanceDrawer } from "@/components/protected/finance-drawer-provider";
import { useAuthModal } from "@/components/auth/auth-modal-provider";

export function BottomNav({ isLoggedIn = true }: { isLoggedIn?: boolean }) {
  const pathname = usePathname();
  const { openFinance } = useFinanceDrawer();
  const { openAuth } = useAuthModal();

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const handleProtectedNavigation = (
    event: MouseEvent<HTMLAnchorElement>,
    href: string,
  ) => {
    if (!isLoggedIn) {
      event.preventDefault();
      openAuth("login", { next: href });
    }
  };

  return (
    <nav
      aria-label="Primary navigation"
      style={{ backgroundColor: "var(--bp-nav-background)", fontFamily: T.uiFont }}
      className="fixed bottom-0 left-1/2 z-50 w-full max-w-[var(--bp-content-width)] -translate-x-1/2 border-t border-bp-border-subtle backdrop-blur-xl"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-bp-accent/30 to-transparent" />
      <div className="grid h-[var(--bp-nav-height)] grid-cols-5 items-center px-2">
        <TabLink
          label="Home"
          href="/"
          icon={Home}
          active={isActive("/")}
        />
        <TabLink
          label="Promo"
          href="/protected/offers"
          icon={Gift}
          active={isActive("/protected/offers")}
          onClick={(event) => handleProtectedNavigation(event, "/protected/offers")}
        />

        <button
          type="button"
          onClick={() => (isLoggedIn ? openFinance("deposit") : openAuth("login"))}
          className="flex h-full min-w-0 flex-col items-center justify-center gap-0.5 rounded-xl text-bp-accent outline-none transition-colors hover:text-amber-300 focus-visible:ring-2 focus-visible:ring-bp-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bp-bg motion-reduce:transition-none"
          aria-label={isLoggedIn ? "Deposit" : "Login"}
        >
          <span className="-mt-5 flex h-[58px] w-[58px] shrink-0 items-center justify-center rounded-full border-[4px] border-bp-bg bg-[image:var(--bp-accent-gradient)] text-bp-accent-foreground shadow-bp-accent transition-transform duration-200 hover:scale-[1.03] active:scale-[0.97] motion-reduce:transition-none">
            {isLoggedIn ? (
              <Wallet size={21} strokeWidth={2.2} className="text-white" />
            ) : (
              <LogIn size={21} strokeWidth={2.2} />
            )}
          </span>
          <span className="text-[11px] font-semibold leading-none">
            {isLoggedIn ? "Deposit" : "Login"}
          </span>
        </button>

        <TabLink
          label="Support"
          href="/protected/support"
          icon={Headphones}
          active={isActive("/protected/support")}
          onClick={(event) => handleProtectedNavigation(event, "/protected/support")}
        />
        <TabLink
          label="Profile"
          href="/protected/profile"
          icon={User}
          active={isActive("/protected/profile")}
          onClick={(event) => handleProtectedNavigation(event, "/protected/profile")}
        />
      </div>
      <div className="h-[env(safe-area-inset-bottom)]" />
    </nav>
  );
}

function TabLink({
  label,
  href,
  icon: Icon,
  active,
  onClick,
}: {
  label: string;
  href: string;
  icon: LucideIcon;
  active: boolean;
  onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      aria-label={label}
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative flex h-full min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-1 pt-1 outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-bp-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bp-bg motion-reduce:transition-none",
        active ? "text-bp-accent" : "text-slate-400 hover:text-slate-200",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "absolute top-1 h-1 w-5 rounded-full bg-bp-accent transition-opacity duration-200 motion-reduce:transition-none",
          active ? "opacity-100" : "opacity-0",
        )}
      />
      <Icon size={20} strokeWidth={active ? 2.2 : 1.8} />
      <span className="text-[11px] font-medium leading-none">{label}</span>
    </Link>
  );
}
