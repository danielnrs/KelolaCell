import type { ReactNode } from "react";
import { requireOwner } from "@/lib/auth";

export default async function OwnerLayout({
  children,
}: {
  children: ReactNode;
}) {
  await requireOwner();
  return <>{children}</>;
}
