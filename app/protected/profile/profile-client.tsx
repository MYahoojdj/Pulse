"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  BarChart3,
  ChevronRight,
  FileText,
  HelpCircle,
  KeyRound,
  LogOut,
  Search,
  User,
  Users,
  Copy,
  Check,
  Pencil,
  Heart,
  Wallet,
} from "lucide-react";

import { T } from "@/components/theme";
import { RecordsPanel } from "@/components/profile/records-panel";
import { PaymentsHistoryPanel } from "@/components/profile/payments-history-panel";
import { ProfileEditPanel } from "@/components/profile/profile-edit-panel";
import { InvitePanel } from "@/components/profile/invite-panel";
import { PlayerSearchModal } from "@/components/profile/player-search-modal";
import { ProtectedFinanceProvider, useFinanceDrawer } from "@/components/protected/finance-drawer-provider";
import { FinanceDrawerTrigger } from "@/components/protected/finance-drawer-trigger";

type Panel = null | "records" | "profile" | "invite" | "deposits" | "withdrawals";

/** Health colour bands — the admin Users table uses the same thresholds. */
function healthColor(health: number) {
  if (health > 50) return T.win;
  return T.accent;
}

function HealthBar({ health }: { health: number }) {
  const color = healthColor(health);
  const [animated, setAnimated] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setAnimated(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div
      style={{
        marginTop: 16,
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "12px 14px",
        borderRadius: T.radius.row,
        background: T.surface,
        border: `1px solid ${T.borderSubtle}`,
      }}
    >
      <Heart size={16} color={color} fill={color} style={{ flexShrink: 0 }} />
      <span style={{ fontSize: 12, fontWeight: 600, color: T.textAccessibleMuted }}>
        Health
      </span>
      <div
        role="progressbar"
        aria-label="Health"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={health}
        style={{
          flex: 1,
          height: 8,
          borderRadius: T.radius.pill,
          background: T.borderSubtle,
          overflow: "hidden",
        }}
      >
        <div
          className="profile-health-fill"
          style={{
            width: `${animated ? health : 0}%`,
            height: "100%",
            borderRadius: 999,
            background: T.accentGradient,
            boxShadow: T.accentShadow,
          }}
        />
      </div>
      <span
        style={{
          minWidth: 40,
          textAlign: "right",
          fontFamily: T.monoFont,
          fontSize: 13,
          fontWeight: 800,
          color,
        }}
      >
        {health}%
      </span>
    </div>
  );
}

function CopyBtn({
  value,
  label = "Copy to clipboard",
}: {
  value: string;
  label?: string;
}) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={async (e) => {
        e.stopPropagation();
        await navigator.clipboard.writeText(value);
        setCopied(true);
        setTimeout(() => setCopied(false), 1600);
      }}
      style={{
        width: 40,
        height: 40,
        borderRadius: T.radius.row,
        background: T.surfaceRaised,
        border: `1px solid ${T.borderSubtle}`,
        color: T.textSecondary,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
        flexShrink: 0,
      }}
      className="profile-copy-button focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bp-accent"
    >
      {copied ? <Check size={15} color={T.win} /> : <Copy size={15} />}
    </button>
  );
}

function MenuItem({
  icon,
  label,
  subtitle,
  right,
  onClick,
  danger,
}: {
  icon: React.ReactNode;
  label: string;
  subtitle: string;
  right?: React.ReactNode;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        width: "100%",
        minHeight: 68,
        padding: "10px 12px",
        borderRadius: T.radius.row,
        background: "transparent",
        border: "none",
        cursor: "pointer",
        textAlign: "left",
      }}
      className={`profile-menu-item group active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bp-accent ${danger ? "hover:bg-rose-400/5" : "hover:bg-white/[0.03]"}`}
    >
      <span
        style={{
          width: 44,
          height: 44,
          borderRadius: T.radius.row,
          background: danger ? T.dangerDim : T.surfaceRaised,
          border: `1px solid ${danger ? T.dangerBorder : T.borderSubtle}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: danger ? T.danger : T.textSecondary,
          flexShrink: 0,
        }}
      >
        {icon}
      </span>
      <span style={{ flex: 1, minWidth: 0, fontFamily: T.uiFont }}>
        <span
          style={{
            display: "block",
            fontSize: 15,
            fontWeight: 600,
            color: danger ? T.danger : T.textPrimary,
          }}
        >
          {label}
        </span>
        <span
          style={{
            display: "block",
            marginTop: 3,
            fontSize: 12,
            color: T.textAccessibleMuted,
          }}
        >
          {subtitle}
        </span>
      </span>
      {right && <span style={{ flexShrink: 0 }}>{right}</span>}
      <ChevronRight size={17} color={danger ? T.danger : T.textAccessibleMuted} />
    </button>
  );
}

function MenuSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section style={{ marginTop: 18 }}>
      <h2
        style={{
          margin: "0 0 8px 4px",
          fontSize: 12,
          fontWeight: 700,
          textTransform: "uppercase",
          letterSpacing: 1.2,
          color: T.textAccessibleMuted,
        }}
      >
        {title}
      </h2>
      <div
        style={{
          padding: 4,
          borderRadius: T.radius.hero,
          background: T.surface,
          border: `1px solid ${T.borderSubtle}`,
          boxShadow: T.cardShadow,
        }}
      >
        {children}
      </div>
    </section>
  );
}

function Skeleton({ width = 64 }: { width?: number }) {
  return (
    <span
      aria-label="Loading"
      role="status"
      style={{
        display: "inline-block",
        width,
        height: 16,
        borderRadius: 999,
        background: T.skeleton,
      }}
      className="animate-pulse motion-reduce:animate-none"
    />
  );
}
export interface ProfileClientProps {
  profile?: {
    id?: string;
    username?: string;
    display_name?: string;
    phone?: string;
    email?: string;
    avatar_url?: string;
    referral_code?: string;
    kyc_status?: string;
    health?: number;
    role?: string;
    created_at?: string;
  };
  wallet?: {
    balance: number;
    total_deposited: number;
    total_withdrawn: number;
    total_wagered: number;
    total_won: number;
    isLocked?: boolean;
    currency?: string;
  };
  betSummary?: { totalBets: number };
  referralSummary?: { referralCount: number; totalEarned: string };
  recentReferrals?: Array<{
    totalEarned: string;
    status: string;
    createdAt: string;
  }>;
  signOutAction: () => Promise<void>;
  defaultPanel?: "records" | "profile" | "invite";
}

/**
 * The header balance. The page's own `wallet` prop is only as fresh as the last
 * server render, so this follows the finance provider instead — it reloads the
 * wallet whenever a deposit or withdraw sheet closes and whenever a payout
 * settles — and falls back to the rendered value until that first load lands.
 * Must render inside <ProtectedFinanceProvider>.
 */
function LiveBalance({ fallback, fallbackCurrency }: { fallback: number; fallbackCurrency: string }) {
  const { balance, currency, balanceLoading, balanceError } = useFinanceDrawer();
  if (balance === null && balanceLoading) return <Skeleton width={88} />;

  return (
    <span
      title={balanceError ?? undefined}
      style={{ display: "inline-flex", flexDirection: "column", alignItems: "flex-end" }}
    >
      <span>
        {balance === null ? fallbackCurrency : currency}{" "}
        {(balance ?? fallback).toLocaleString("en-PK", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}
      </span>
      {balanceError && (
        <span style={{ fontFamily: T.uiFont, fontSize: 12, fontWeight: 500, color: T.textAccessibleMuted }}>
          Showing last saved balance
        </span>
      )}
    </span>
  );
}

export default function ProfileClient({
  profile,
  wallet,
  betSummary,
  referralSummary,
  recentReferrals = [],
  signOutAction,
  defaultPanel,
}: ProfileClientProps) {
  const router = useRouter();
  const [panel, setPanel] = useState<Panel>(defaultPanel ?? null);
  const [signingOut, setSigningOut] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const balance = wallet?.balance ?? 0;
  const currency = wallet?.currency ?? "PKR";
  const profileAvailable = Boolean(profile?.id || profile?.username || profile?.display_name);
  const avatarLabel =
    profile?.display_name?.[0]?.toUpperCase() ??
    profile?.username?.[0]?.toUpperCase() ??
    "?";

  const handleSignOut = async () => {
    setSigningOut(true);
    await signOutAction();
  };

  const closePanel = () => setPanel(null);

  // Panels render inside the finance provider so the bottom nav (rendered by
  // the provider) stays visible, and inside a full-height shell so short panels
  // don't collapse to their content height.
  const panelNode =
    panel === "records" ? (
      <RecordsPanel onBack={closePanel} />
    ) : panel === "deposits" ? (
      <PaymentsHistoryPanel kind="deposit" onBack={closePanel} />
    ) : panel === "withdrawals" ? (
      <PaymentsHistoryPanel kind="withdrawal" onBack={closePanel} />
    ) : panel === "profile" ? (
      <ProfileEditPanel
        onBack={closePanel}
        profile={{
          id: profile?.id,
          username: profile?.username,
          display_name: profile?.display_name,
          phone: profile?.phone,
          email: profile?.email,
          avatar_url: profile?.avatar_url,
          created_at: profile?.created_at,
        }}
      />
    ) : panel === "invite" ? (
      <InvitePanel
        onBack={closePanel}
        referralCode={profile?.referral_code}
        recentReferrals={recentReferrals}
      />
    ) : null;

  if (panelNode) {
    return (
      <ProtectedFinanceProvider>
        {/* Pinned to the viewport so the panel never adds document height —
            in flow it could still push the page taller than the screen, which
            let the whole page scroll and dragged the action bar off the nav.
            z-30 keeps it under the bottom nav (z-50) and the finance sheets. */}
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 30,
            display: "flex",
            justifyContent: "center",
            paddingBottom: "calc(var(--bp-nav-height) + env(safe-area-inset-bottom))",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              width: "100%",
              maxWidth: "var(--bp-content-width)",
              minHeight: 0,
              overflow: "hidden",
              background: T.bg,
              fontFamily: T.uiFont,
            }}
          >
            {panelNode}
          </div>
        </div>
      </ProtectedFinanceProvider>
    );
  }

  return (
    <ProtectedFinanceProvider>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          background: T.bg,
          minHeight: "100dvh",
          width: "100%",
          maxWidth: "var(--bp-content-width)",
          margin: "0 auto",
          fontFamily: T.uiFont,
        }}
      >
        {/* Header */}
        <header
          style={{
            paddingTop: "max(20px, env(safe-area-inset-top))",
            paddingRight: 16,
            paddingBottom: 16,
            paddingLeft: 16,
            background: T.profileHeader,
            borderBottom: `1px solid ${T.borderSubtle}`,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div
              style={{
                position: "relative",
                width: 64,
                height: 64,
                padding: 3,
                borderRadius: 999,
                flexShrink: 0,
                background: T.accentGradient,
                boxShadow: T.accentShadow,
              }}
            >
              {profile?.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt="Profile avatar"
                  style={{
                    width: 58,
                    height: 58,
                    borderRadius: 999,
                    border: `2px solid ${T.bg}`,
                    objectFit: "cover",
                  }}
                />
              ) : (
                <div
                  aria-label="Profile avatar"
                  style={{
                    width: 58,
                    height: 58,
                    borderRadius: 999,
                    border: `2px solid ${T.bg}`,
                    background: T.surfaceRaised,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: T.monoFont,
                    fontSize: 24,
                    fontWeight: 800,
                    color: T.accent,
                  }}
                >
                  {avatarLabel}
                </div>
              )}
              <span
                title="VIP level"
                style={{
                  position: "absolute",
                  right: -5,
                  bottom: -2,
                  padding: "3px 7px",
                  borderRadius: 999,
                  background: T.surfaceRaised,
                  border: `1px solid ${T.accentBorder}`,
                  fontFamily: T.monoFont,
                  fontSize: 12,
                  fontWeight: 800,
                  color: T.accent,
                  lineHeight: 1.2,
                }}
              >
                V0
              </span>
            </div>

            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span
                  style={{
                    minWidth: 0,
                    flex: 1,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                    fontSize: 18,
                    fontWeight: 600,
                    color: T.textPrimary,
                  }}
                >
                  {profile?.display_name || profile?.username || "—"}
                </span>
                <button
                  type="button"
                  onClick={() => setPanel("profile")}
                  aria-label="Edit profile name"
                  title="Edit profile"
                  className="profile-copy-button flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bp-accent"
                  style={{
                    background: T.accentDim,
                    borderColor: T.accentBorder,
                    color: T.accent,
                  }}
                >
                  <Pencil size={16} />
                </button>
              </div>
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  maxWidth: "100%",
                  marginTop: 5,
                  padding: "2px 3px 2px 10px",
                  borderRadius: 999,
                  background: T.surfaceRaised,
                  border: `1px solid ${T.borderSubtle}`,
                }}
              >
                <span
                  style={{
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                    fontFamily: T.monoFont,
                    fontSize: 12,
                    color: T.textAccessibleMuted,
                  }}
                >
                  ID · {profile?.id?.slice(0, 9) ?? "—"}
                </span>
                {profile?.id && <CopyBtn value={profile.id} label="Copy user ID" />}
              </div>
            </div>

            <div style={{ flexShrink: 0, textAlign: "right" }}>
              <p
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: 1,
                  color: T.textAccessibleMuted,
                }}
              >
                Balance
              </p>
              <p
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "flex-end",
                  gap: 5,
                  marginTop: 3,
                  fontFamily: T.monoFont,
                  fontSize: 14,
                  fontWeight: 800,
                  color: T.accent,
                  whiteSpace: "nowrap",
                }}
              >
                <Wallet size={15} aria-hidden="true" />
                <LiveBalance fallback={balance} fallbackCurrency={currency} />
              </p>
            </div>
          </div>

          {!profileAvailable && (
            <div
              role="status"
              style={{
                marginTop: 12,
                padding: "12px 14px",
                borderRadius: 12,
                background: T.surface,
                border: `1px solid ${T.borderSubtle}`,
                color: T.textAccessibleMuted,
                fontSize: 13,
              }}
            >
              <span>Profile details are unavailable right now.</span>
              <button
                type="button"
                onClick={() => router.refresh()}
                className="ml-2 min-h-11 rounded-row px-3 font-semibold text-bp-accent underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bp-accent"
              >
                Try again
              </button>
            </div>
          )}

          <HealthBar health={profile?.health ?? 50} />

          <div
            style={{
              marginTop: 12,
              display: "grid",
              gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
              gap: 8,
            }}
          >
            {(
              [
                { icon: <ArrowUpFromLine size={18} />, label: "Withdraw", financeTrigger: "withdraw" as const },
                { icon: <ArrowDownToLine size={18} />, label: "Deposit", financeTrigger: "deposit" as const },
                { icon: <BarChart3 size={18} />, label: "Records", action: () => setPanel("records") },
              ] as const
            ).map((btn) => {
              const highlighted = btn.label === "Deposit";
              const className = `flex min-h-[60px] w-full flex-col items-center justify-center gap-1.5 rounded-row border text-[13px] font-semibold transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bp-accent motion-reduce:transition-none ${
                highlighted
                  ? "border-transparent text-bp-accent-foreground shadow-bp-accent"
                  : "border-bp-border-subtle text-[var(--bp-text-secondary)] hover:border-bp-accent/40"
              }`;
              const actionStyle = highlighted
                ? { background: T.accentGradient }
                : { background: T.surface, borderColor: T.borderSubtle };
              const content = (
                <>
                  {btn.icon}
                  <span>{btn.label}</span>
                </>
              );

              if ("financeTrigger" in btn) {
                return (
                  <FinanceDrawerTrigger
                    key={btn.label}
                    action={btn.financeTrigger}
                    className={className}
                  >
                    <span
                      className="flex min-h-[60px] w-full flex-col items-center justify-center gap-1.5 rounded-row"
                      style={actionStyle}
                    >
                      {content}
                    </span>
                  </FinanceDrawerTrigger>
                );
              }
              return (
                <button
                  key={btn.label}
                  type="button"
                  onClick={btn.action}
                  className={className}
                  style={actionStyle}
                >
                  {content}
                </button>
              );
            })}
          </div>
        </header>

        {/* Stats row */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
            margin: "14px 16px 0",
            overflow: "hidden",
            borderRadius: T.radius.hero,
            background: T.surface,
            border: `1px solid ${T.borderSubtle}`,
          }}
        >
          {[
            {
              label: "Total Bets",
              value: String(betSummary?.totalBets ?? 0),
              loading: betSummary === undefined,
            },
            {
              label: "Referrals",
              value: String(referralSummary?.referralCount ?? 0),
              loading: referralSummary === undefined,
            },
            {
              label: "Earned",
              value: `Rs ${Number(referralSummary?.totalEarned ?? 0).toLocaleString("en-PK")}`,
              loading: referralSummary === undefined,
            },
          ].map((stat, index) => (
            <div
              key={stat.label}
              style={{
                minWidth: 0,
                padding: "14px 6px",
                textAlign: "center",
                borderRight: index < 2 ? `1px solid ${T.borderSubtle}` : undefined,
              }}
            >
              <p
                style={{
                  minHeight: 20,
                  fontFamily: T.monoFont,
                  fontSize: 16,
                  fontWeight: 800,
                  color: T.textPrimary,
                  whiteSpace: "nowrap",
                }}
              >
                {stat.loading ? <Skeleton width={46} /> : stat.value}
              </p>
              <p
                style={{
                  marginTop: 5,
                  fontSize: 12,
                  fontWeight: 600,
                  textTransform: "uppercase",
                  letterSpacing: 0.8,
                  color: T.textAccessibleMuted,
                }}
              >
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        <div style={{ padding: "0 16px 24px", flex: 1 }}>
          <MenuSection title="Account">
            <MenuItem
              icon={<FileText size={19} />}
              label="My records"
              subtitle="Details, bets and reports"
              onClick={() => setPanel("records")}
            />
            <MenuItem
              icon={<ArrowDownToLine size={19} />}
              label="Manage deposit"
              subtitle="View deposit history and status"
              onClick={() => setPanel("deposits")}
            />
            <MenuItem
              icon={<ArrowUpFromLine size={19} />}
              label="Manage withdrawal"
              subtitle="View withdrawal history and status"
              onClick={() => setPanel("withdrawals")}
            />
          </MenuSection>

          <MenuSection title="Rewards">
            <MenuItem
              icon={<Users size={19} />}
              label="Invite"
              subtitle="Share your referral link"
              right={
                <span
                  style={{
                    padding: "6px 9px",
                    borderRadius: T.radius.pill,
                    background: T.accentDim,
                    border: `1px solid ${T.accentBorder}`,
                    fontSize: 12,
                    fontWeight: 700,
                    color: T.accent,
                    whiteSpace: "nowrap",
                  }}
                >
                  Get Rs 600
                </span>
              }
              onClick={() => setPanel("invite")}
            />
            <MenuItem
              icon={<User size={19} />}
              label="Profile"
              subtitle="Edit your personal details"
              onClick={() => setPanel("profile")}
            />
          </MenuSection>

          <MenuSection title="Support">
            <MenuItem
              icon={<Search size={19} />}
              label="Search Player"
              subtitle="Find a player by username or ID"
              onClick={() => setSearchOpen(true)}
            />
            <MenuItem
              icon={<HelpCircle size={19} />}
              label="FAQ"
              subtitle="Answers and account help"
              onClick={() => router.push("/protected/support#faq")}
            />
          </MenuSection>

          <MenuSection title="Security">
            <MenuItem
              icon={<KeyRound size={19} />}
              label="Change password"
              subtitle="Update your sign-in credentials"
              onClick={() => router.push("/auth/update-password")}
            />
            <MenuItem
              icon={<LogOut size={19} />}
              label={signingOut ? "Signing out…" : "Sign out"}
              subtitle="Sign out of this device"
              onClick={handleSignOut}
              danger
            />
          </MenuSection>
        </div>
      </div>

      {searchOpen && <PlayerSearchModal onClose={() => setSearchOpen(false)} />}
    </ProtectedFinanceProvider>
  );
}
