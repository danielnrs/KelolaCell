import type { ReactNode } from "react";
import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DashboardShell } from "@/components/layout/DashboardShell";

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = await requireAuth();

  const setting = await prisma.storeSetting.findUnique({
    where: { id: "default" },
    select: { storeName: true },
  });

  return (
    <DashboardShell user={user} storeName={setting?.storeName || "KelolaCell"}>
      {children}
    </DashboardShell>
  );
}
