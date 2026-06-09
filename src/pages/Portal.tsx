import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  Inbox,
  CalendarHeart,
  CalendarDays,
  Users,
  Wallet,
  Building2,
  BarChart3,
  Settings as SettingsIcon,
  ChevronLeft,
  Menu,
  X,
  RotateCcw,
  ExternalLink,
  ShieldCheck,
  Briefcase,
  HardHat,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { BRAND } from "@/lib/brand";
import { TODAY } from "@/lib/clock";
import { formatDate } from "@/lib/format";
import { Logo } from "@/components/ui/Logo";
import { Avatar } from "@/components/dashboard/kit";
import { cn } from "@/lib/cn";
import type { ViewerRole } from "@/lib/types";

import { Overview } from "@/components/dashboard/Overview";
import { Inquiries } from "@/components/dashboard/Inquiries";
import { Events } from "@/components/dashboard/Events";
import { CalendarView } from "@/components/dashboard/CalendarView";
import { StaffView } from "@/components/dashboard/StaffView";
import { Accounting } from "@/components/dashboard/Accounting";
import { Vendors } from "@/components/dashboard/Vendors";
import { Reports } from "@/components/dashboard/Reports";
import { Settings } from "@/components/dashboard/Settings";
import { MySchedule } from "@/components/dashboard/MySchedule";
import { MyEvents } from "@/components/dashboard/MyEvents";

type TabKey =
  | "overview"
  | "inquiries"
  | "events"
  | "calendar"
  | "staff"
  | "accounting"
  | "vendors"
  | "reports"
  | "settings"
  | "my-schedule"
  | "my-events";

interface NavItem {
  key: TabKey;
  label: string;
  icon: LucideIcon;
  roles: ViewerRole[];
  group: string;
}

const NAV: NavItem[] = [
  { key: "overview", label: "Overview", icon: LayoutDashboard, roles: ["admin", "manager"], group: "Operations" },
  { key: "inquiries", label: "Inquiries", icon: Inbox, roles: ["admin", "manager"], group: "Operations" },
  { key: "events", label: "Events", icon: CalendarHeart, roles: ["admin", "manager"], group: "Operations" },
  { key: "calendar", label: "Calendar", icon: CalendarDays, roles: ["admin", "manager"], group: "Operations" },
  { key: "staff", label: "Staff & Scheduling", icon: Users, roles: ["admin", "manager"], group: "Team" },
  { key: "vendors", label: "Vendors", icon: Building2, roles: ["admin", "manager"], group: "Team" },
  { key: "accounting", label: "Accounting", icon: Wallet, roles: ["admin"], group: "Business" },
  { key: "reports", label: "Reports", icon: BarChart3, roles: ["admin", "manager"], group: "Business" },
  { key: "settings", label: "Settings", icon: SettingsIcon, roles: ["admin"], group: "Business" },
  { key: "my-schedule", label: "My Schedule", icon: CalendarDays, roles: ["staff"], group: "My Work" },
  { key: "my-events", label: "My Events", icon: CalendarHeart, roles: ["staff"], group: "My Work" },
];

const ROLES: { key: ViewerRole; label: string; icon: LucideIcon; who: string }[] = [
  { key: "admin", label: "Admin", icon: ShieldCheck, who: "Rachel Byler · Owner" },
  { key: "manager", label: "Manager", icon: Briefcase, who: "JR Byler · Venue Manager" },
  { key: "staff", label: "Staff", icon: HardHat, who: "Team member" },
];

export default function Portal() {
  const role = useStore((s) => s.role);
  const setRole = useStore((s) => s.setRole);
  const staff = useStore((s) => s.staff);
  const currentStaffId = useStore((s) => s.currentStaffId);
  const setCurrentStaff = useStore((s) => s.setCurrentStaff);
  const resetDemo = useStore((s) => s.resetDemo);

  const visibleNav = useMemo(() => NAV.filter((n) => n.roles.includes(role)), [role]);
  const [tab, setTab] = useState<TabKey>(visibleNav[0]?.key ?? "overview");
  const [mobileOpen, setMobileOpen] = useState(false);

  // If the active tab isn't allowed for the current role, snap to the first allowed.
  useEffect(() => {
    if (!visibleNav.some((n) => n.key === tab)) setTab(visibleNav[0]?.key ?? "overview");
  }, [visibleNav, tab]);

  const me = staff.find((s) => s.id === currentStaffId);
  const activeNav = NAV.find((n) => n.key === tab);

  const groups = useMemo(() => {
    const g: Record<string, NavItem[]> = {};
    visibleNav.forEach((n) => {
      (g[n.group] ??= []).push(n);
    });
    return g;
  }, [visibleNav]);

  const renderTab = () => {
    switch (tab) {
      case "overview": return <Overview onNavigate={(t) => setTab(t as TabKey)} />;
      case "inquiries": return <Inquiries />;
      case "events": return <Events />;
      case "calendar": return <CalendarView />;
      case "staff": return <StaffView />;
      case "accounting": return <Accounting />;
      case "vendors": return <Vendors />;
      case "reports": return <Reports />;
      case "settings": return <Settings />;
      case "my-schedule": return <MySchedule />;
      case "my-events": return <MyEvents />;
      default: return null;
    }
  };

  const sidebar = (
    <div className="flex h-full flex-col bg-gradient-to-b from-[#2e0f1d] via-wine-deep to-[#1c0a14] text-cream">
      <div className="flex items-center justify-between px-5 py-5">
        <Link to="/" className="text-cream/95 transition hover:opacity-80">
          <Logo />
        </Link>
        <button className="lg:hidden" onClick={() => setMobileOpen(false)} aria-label="Close">
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Role switcher */}
      <div className="px-4">
        <div className="mb-2 px-1 text-[0.62rem] font-bold uppercase tracking-[0.2em] text-cream/45">
          Viewing as
        </div>
        <div className="grid grid-cols-3 gap-1 rounded-xl bg-black/20 p-1">
          {ROLES.map((r) => (
            <button
              key={r.key}
              onClick={() => setRole(r.key)}
              className={cn(
                "flex flex-col items-center gap-1 rounded-lg py-2 text-[0.7rem] font-semibold transition",
                role === r.key ? "bg-honey text-ink shadow" : "text-cream/70 hover:bg-white/5",
              )}
            >
              <r.icon className="h-4 w-4" />
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* Nav */}
      <nav className="mt-5 flex-1 overflow-y-auto px-3 no-scrollbar">
        {Object.entries(groups).map(([group, items]) => (
          <div key={group} className="mb-5">
            <div className="mb-1 px-3 text-[0.6rem] font-bold uppercase tracking-[0.2em] text-cream/40">
              {group}
            </div>
            {items.map((n) => (
              <button
                key={n.key}
                onClick={() => {
                  setTab(n.key);
                  setMobileOpen(false);
                }}
                className={cn(
                  "group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                  tab === n.key ? "bg-cream/10 text-cream" : "text-cream/65 hover:bg-cream/5 hover:text-cream",
                )}
              >
                {tab === n.key && (
                  <motion.span
                    layoutId="navactive"
                    className="absolute left-0 h-6 w-1 rounded-r-full bg-honey"
                  />
                )}
                <n.icon className="h-[18px] w-[18px]" />
                {n.label}
              </button>
            ))}
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="border-t border-cream/10 p-3">
        <button
          onClick={resetDemo}
          className="mb-1 flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm text-cream/60 transition hover:bg-cream/5 hover:text-cream"
        >
          <RotateCcw className="h-[18px] w-[18px]" /> Reset demo data
        </button>
        <Link
          to="/"
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm text-cream/60 transition hover:bg-cream/5 hover:text-cream"
        >
          <ExternalLink className="h-[18px] w-[18px]" /> Back to website
        </Link>
      </div>
    </div>
  );

  return (
    <div className="grain min-h-screen bg-cream text-ink">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[264px] lg:block">{sidebar}</aside>

      {/* Mobile sidebar */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-40 bg-ink/50 lg:hidden"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              className="fixed inset-y-0 left-0 z-50 w-[280px] lg:hidden"
            >
              {sidebar}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main */}
      <div className="lg:pl-[264px]">
        {/* Topbar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-sand/70 bg-cream/85 px-4 backdrop-blur-xl md:px-7">
          <div className="flex items-center gap-3">
            <button
              className="grid h-9 w-9 place-items-center rounded-lg border border-sand lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:block">
              <div className="text-[0.7rem] uppercase tracking-widest text-cocoa/55">
                {activeNav?.group ?? "Portal"}
              </div>
              <div className="font-display text-lg leading-none text-ink">{activeNav?.label}</div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {role === "staff" && (
              <select
                value={currentStaffId}
                onChange={(e) => setCurrentStaff(e.target.value)}
                className="rounded-lg border border-sand bg-bone px-3 py-1.5 text-sm font-medium text-ink outline-none focus:border-wine"
                title="Demo: switch which team member you're signed in as"
              >
                {staff
                  .filter((s) => s.role !== "Owner")
                  .map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} · {s.role}
                    </option>
                  ))}
              </select>
            )}
            <div className="hidden text-right md:block">
              <div className="text-sm font-semibold leading-tight text-ink">
                {role === "staff" ? me?.name : ROLES.find((r) => r.key === role)?.who.split(" · ")[0]}
              </div>
              <div className="text-[0.72rem] text-cocoa/60">
                {role === "staff" ? me?.role : ROLES.find((r) => r.key === role)?.who.split(" · ")[1]}
              </div>
            </div>
            <Avatar
              name={role === "staff" ? me?.name ?? "Team" : ROLES.find((r) => r.key === role)?.who ?? "Admin"}
              hue={role === "staff" ? me?.hue ?? 20 : role === "admin" ? 340 : 25}
              size={38}
            />
          </div>
        </header>

        {/* Demo banner */}
        <div className="flex items-center gap-2 bg-wine/[0.06] px-4 py-2 text-center text-xs text-wine md:px-7">
          <span className="font-script text-lg leading-none text-wine">demo</span>
          <span className="text-cocoa/70">
            You're exploring as <strong className="capitalize text-wine">{role}</strong> · {formatDate(
              TODAY.toISOString().slice(0, 10),
              { long: true, weekday: true },
            )} · Switch perspectives anytime — no login required.
          </span>
        </div>

        <main className="p-4 md:p-7">
          <AnimatePresence mode="wait">{renderTab()}</AnimatePresence>
        </main>
      </div>
    </div>
  );
}
