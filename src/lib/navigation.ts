import type { Role } from "@/generated/prisma/enums";

export interface NavItem {
  title: string;
  href: string;
  icon:
    | "LayoutDashboard"
    | "ShoppingCart"
    | "Wrench"
    | "PackagePlus"
    | "Boxes"
    | "Package"
    | "BarChart3"
    | "History"
    | "Users"
    | "Settings";
  roles: readonly Role[];
  group: "operasional" | "manajemen";
}

export const NAV_ITEMS: readonly NavItem[] = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: "LayoutDashboard",
    roles: ["OWNER", "STAFF"],
    group: "operasional",
  },
  {
    title: "Kasir (POS)",
    href: "/pos",
    icon: "ShoppingCart",
    roles: ["OWNER", "STAFF"],
    group: "operasional",
  },
  {
    title: "Servis HP",
    href: "/repairs",
    icon: "Wrench",
    roles: ["OWNER", "STAFF"],
    group: "operasional",
  },
  {
    title: "Barang Masuk",
    href: "/stock-in",
    icon: "PackagePlus",
    roles: ["OWNER", "STAFF"],
    group: "operasional",
  },
  {
    title: "Cek Stok & IMEI",
    href: "/inventory",
    icon: "Boxes",
    roles: ["OWNER", "STAFF"],
    group: "operasional",
  },
  {
    title: "Master Produk",
    href: "/products",
    icon: "Package",
    roles: ["OWNER"],
    group: "manajemen",
  },
  {
    title: "Laporan Keuangan",
    href: "/reports",
    icon: "BarChart3",
    roles: ["OWNER"],
    group: "manajemen",
  },
  {
    title: "Audit Log & IMEI",
    href: "/audit-logs",
    icon: "History",
    roles: ["OWNER"],
    group: "manajemen",
  },
  {
    title: "Manajemen Staff",
    href: "/staff",
    icon: "Users",
    roles: ["OWNER"],
    group: "manajemen",
  },
  {
    title: "Pengaturan Konter",
    href: "/settings",
    icon: "Settings",
    roles: ["OWNER"],
    group: "manajemen",
  },
];

export function getNavItemsForRole(role: Role): NavItem[] {
  return NAV_ITEMS.filter((item) => item.roles.includes(role));
}
