import { NextResponse } from "next/server";
import { hashPassword, requireApiOwner } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateStaffSchema } from "@/lib/validations/auth";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiOwner();
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = updateStaffSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Data perubahan staff tidak valid.",
          errors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const target = await prisma.user.findUnique({
      where: { id },
      select: { id: true, role: true },
    });

    if (!target || target.role !== "STAFF") {
      return NextResponse.json(
        { success: false, message: "Akun staff tidak ditemukan." },
        { status: 404 }
      );
    }

    const emailValue =
      parsed.data.email === undefined ? undefined : parsed.data.email || null;

    if (parsed.data.username || emailValue) {
      const conflict = await prisma.user.findFirst({
        where: {
          id: { not: id },
          OR: [
            ...(parsed.data.username ? [{ username: parsed.data.username }] : []),
            ...(emailValue ? [{ email: emailValue }] : []),
          ],
        },
        select: { username: true, email: true },
      });

      if (conflict) {
        const conflictField =
          parsed.data.username && conflict.username === parsed.data.username
            ? "Username"
            : "Email";
        return NextResponse.json(
          { success: false, message: `${conflictField} sudah digunakan.` },
          { status: 409 }
        );
      }
    }

    const updateData: {
      name?: string;
      username?: string;
      email?: string | null;
      isActive?: boolean;
      passwordHash?: string;
    } = {};

    if (parsed.data.name !== undefined) updateData.name = parsed.data.name;
    if (parsed.data.username !== undefined) updateData.username = parsed.data.username;
    if (emailValue !== undefined) updateData.email = emailValue;
    if (parsed.data.isActive !== undefined) updateData.isActive = parsed.data.isActive;
    if (parsed.data.password) {
      updateData.passwordHash = await hashPassword(parsed.data.password);
    }

    const updated = await prisma.user.update({
      where: { id },
      data: updateData,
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

    return NextResponse.json({
      success: true,
      message: "Data staff berhasil diperbarui.",
      data: updated,
    });
  } catch (error) {
    console.error("Update staff error:", error);
    return NextResponse.json(
      { success: false, message: "Gagal memperbarui data staff." },
      { status: 500 }
    );
  }
}
