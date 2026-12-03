import type { Role } from "@/generated/prisma/enums";

export const OWNER_ONLY_ROUTES = [
  "/products",
  "/reports",
  "/audit-logs",
  "/staff",
  "/settings",
] as const;

export const PERMISSIONS = {
  VIEW_FINANCIALS: ["OWNER"] as readonly Role[],
  VIEW_HPP: ["OWNER"] as readonly Role[],
  MANAGE_PRODUCTS: ["OWNER"] as readonly Role[],
  VERIFY_STOCK_IN: ["OWNER"] as readonly Role[],
  VIEW_AUDIT_LOGS: ["OWNER"] as readonly Role[],
  MANAGE_STAFF: ["OWNER"] as readonly Role[],
  MANAGE_SETTINGS: ["OWNER"] as readonly Role[],
  USE_POS: ["OWNER", "STAFF"] as readonly Role[],
  MANAGE_REPAIRS: ["OWNER", "STAFF"] as readonly Role[],
  CREATE_STOCK_IN: ["OWNER", "STAFF"] as readonly Role[],
  VIEW_INVENTORY: ["OWNER", "STAFF"] as readonly Role[],
} as const;

export type Permission = keyof typeof PERMISSIONS;

export function hasPermission(role: Role, permission: Permission): boolean {
  return PERMISSIONS[permission].includes(role);
}

export function isOwnerOnlyRoute(pathname: string): boolean {
  return OWNER_ONLY_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );
}
