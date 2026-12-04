"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  Boxes,
  History,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  Package,
  PackagePlus,
  Settings,
  ShoppingCart,
  Smartphone,
  Users,
  Wrench,
  X,
} from "lucide-react";
import { getNavItemsForRole, type NavItem } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import type { SessionUser } from "@/types";

const ICONS: Record<NavItem["icon"], typeof LayoutDashboard> = {
  LayoutDashboard,
  ShoppingCart,
  Wrench,
  PackagePlus,
  Boxes,
  Package,
  BarChart3,
  History,
  Users,
  Settings,
};

interface DashboardShellProps {
  user: SessionUser;
  storeName: string;
  children: ReactNode;
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export function DashboardShell({
  user,
  storeName,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const navItems = getNavItemsForRole(user.role);
  const operationalItems = navItems.filter((item) => item.group === "operasional");
  const managementItems = navItems.filter((item) => item.group === "manajemen");

  const activeNav = navItems.find(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`)
  );

  const initials = getInitials(user.name) || "U";

  async function handleLogout() {
    setIsLoggingOut(true);
    setMobileMenuOpen(false);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.replace("/login");
      router.refresh();
    } catch {
      setIsLoggingOut(false);
    }
  }

  function renderNavGroup(label: string, items: NavItem[]) {
    if (items.length === 0) return null;

    return (
      <div className="space-y-1">
        <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
          {label}
        </p>
        {items.map((item) => {
          const Icon = ICONS[item.icon];
          const isActive =
            pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileMenuOpen(false)}
              className={cn(
                "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 active:scale-[0.98]",
                isActive
                  ? "bg-linear-to-r from-indigo-600 to-blue-600 text-white shadow-md shadow-indigo-600/25"
                  : "text-slate-300 hover:bg-white/6 hover:text-white"
              )}
            >
              <Icon
                className={cn(
                  "h-4 w-4 shrink-0 transition-colors",
                  isActive
                    ? "text-white"
                    : "text-slate-400 group-hover:text-indigo-300"
                )}
              />
              <span className="truncate">{item.title}</span>
            </Link>
          );
        })}
      </div>
    );
  }

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#0b1120] text-slate-100">
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
        <Link
          href="/dashboard"
          onClick={() => setMobileMenuOpen(false)}
          className="flex items-center gap-3"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-linear-to-br from-indigo-500 to-blue-600 text-white shadow-md shadow-indigo-500/25">
            <Smartphone className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold tracking-tight text-white">
              {storeName}
            </p>
            <p className="text-[11px] text-slate-400">Operasional Konter</p>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Tutup menu"
          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white active:scale-95 lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
        {renderNavGroup("Operasional", operationalItems)}
        {renderNavGroup("Manajemen Owner", managementItems)}
      </nav>

      <div className="border-t border-white/10 p-3">
        <div className="mb-2.5 flex items-center gap-3 rounded-xl border border-white/10 bg-white/4 px-3 py-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-indigo-500 to-cyan-500 text-xs font-bold text-white">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">
              {user.name}
            </p>
            <p className="truncate text-xs text-slate-400">@{user.username}</p>
          </div>
          <span
            className={cn(
              "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide",
              user.role === "OWNER"
                ? "bg-indigo-500/20 text-indigo-300 ring-1 ring-indigo-400/30"
                : "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/30"
            )}
          >
            {user.role}
          </span>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          disabled={isLoggingOut}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/3 px-3 py-2 text-sm font-medium text-slate-300 transition hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-300 active:scale-[0.98] disabled:opacity-60"
        >
          {isLoggingOut ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <LogOut className="h-4 w-4" />
          )}
          <span>{isLoggingOut ? "Keluar..." : "Keluar"}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#f4f6fa]">
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64">
        {sidebarContent}
      </aside>

      <div
        aria-hidden={!mobileMenuOpen}
        className={cn(
          "fixed inset-0 z-50 flex transition-opacity duration-300 lg:hidden",
          mobileMenuOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        )}
      >
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-[2px]"
        />
        <aside
          className={cn(
            "relative z-10 w-72 max-w-[82vw] shadow-2xl transition-transform duration-300 ease-out",
            mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
          )}
        >
          {sidebarContent}
        </aside>
      </div>

      {isLoggingOut && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/35 backdrop-blur-xs animate-fade-in">
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-slate-200 bg-white px-7 py-6 shadow-xl">
            <Loader2 className="h-7 w-7 animate-spin text-indigo-600" />
            <p className="text-sm font-semibold text-slate-800">
              Mengakhiri sesi...
            </p>
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/85 px-4 backdrop-blur-md sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Buka menu navigasi"
              className="rounded-xl border border-slate-200 bg-white p-2 text-slate-700 shadow-2xs transition hover:bg-slate-100 active:scale-95 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-base font-bold tracking-tight text-slate-900 sm:text-lg">
                {activeNav?.title || "Dashboard"}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span
              className={cn(
                "rounded-full px-2.5 py-1 text-xs font-semibold",
                user.role === "OWNER"
                  ? "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/80"
                  : "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80"
              )}
            >
              {user.role === "OWNER" ? "Owner" : "Staff"}
            </span>
            <div className="hidden items-center gap-2 rounded-full border border-slate-200 bg-slate-50/80 py-1 pl-1.5 pr-3 sm:flex">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-linear-to-br from-indigo-600 to-blue-600 text-[10px] font-bold text-white">
                {initials}
              </div>
              <span className="text-xs font-semibold text-slate-700">
                {user.name}
              </span>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div key={pathname} className="mx-auto w-full max-w-6xl animate-fade-up">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
