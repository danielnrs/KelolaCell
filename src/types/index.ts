import type { Role } from "@/generated/prisma/enums";

export interface SessionUser {
  id: string;
  name: string;
  username: string;
  email: string | null;
  role: Role;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: Record<string, string[]>;
}
