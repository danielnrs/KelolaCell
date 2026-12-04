import { NextResponse } from "next/server";
import { hashPassword, requireApiOwner } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createStaffSchema } from "@/lib/validations/auth";

export async function GET() {
  const auth = await requireApiOwner();
  if (auth.error) return auth.error;

  const staffList = await prisma.user.findMany({
    where: { role: "STAFF" },
    select: {
      id: true,
      name: true,
      username: true,
      email: true,
      role: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({
    success: true,
    data: staffList,
  });
}

export async function POST(request: Request) {
  const auth = await requireApiOwner();
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    const parsed = createStaffSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Data staff tidak valid.",
          errors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const emailValue = parsed.data.email || null;

    const existing = await prisma.user.findFirst({
      where: {
        OR: [
          { username: parsed.data.username },
          ...(emailValue ? [{ email: emailValue }] : []),
        ],
      },
      select: { username: true, email: true },
    });

    if (existing) {
      const conflictField =
        existing.username === parsed.data.username ? "Username" : "Email";
      return NextResponse.json(
        { success: false, message: `${conflictField} sudah digunakan.` },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(parsed.data.password);

    const created = await prisma.user.create({
      data: {
        name: parsed.data.name,
        username: parsed.data.username,
        email: emailValue,
        passwordHash,
        role: "STAFF",
        isActive: true,
      },
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Akun staff berhasil ditambahkan.",
        data: created,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create staff error:", error);
    return NextResponse.json(
      { success: false, message: "Gagal menambahkan akun staff." },
      { status: 500 }
    );
  }
}
