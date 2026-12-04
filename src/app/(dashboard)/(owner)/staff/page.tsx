import { requireOwner } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  StaffManagementClient,
  type StaffRecord,
} from "@/components/features/staff/StaffManagementClient";

export default async function StaffPage() {
  await requireOwner();

  const staffRows = await prisma.user.findMany({
    where: { role: "STAFF" },
    select: {
      id: true,
      name: true,
      username: true,
      email: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
    },
    orderBy: { createdAt: "desc" },
  });

  const initialStaff: StaffRecord[] = staffRows.map((row) => ({
    ...row,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }));

  return <StaffManagementClient initialStaff={initialStaff} />;
}
