"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  CheckCircle2,
  Edit3,
  Loader2,
  Plus,
  Search,
  UserCheck,
  UserPlus,
  UserX,
  Users,
  X,
} from "lucide-react";
import { cn, formatDateTime } from "@/lib/utils";

export interface StaffRecord {
  id: string;
  name: string;
  username: string;
  email: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface StaffFormState {
  name: string;
  username: string;
  email: string;
  password: string;
}

const EMPTY_FORM: StaffFormState = {
  name: "",
  username: "",
  email: "",
  password: "",
};

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export function StaffManagementClient({
  initialStaff,
}: {
  initialStaff: StaffRecord[];
}) {
  const [staffList, setStaffList] = useState<StaffRecord[]>(initialStaff);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "ACTIVE" | "INACTIVE">(
    "ALL"
  );

  const [modalMode, setModalMode] = useState<"create" | "edit" | null>(null);
  const [editingStaff, setEditingStaff] = useState<StaffRecord | null>(null);
  const [form, setForm] = useState<StaffFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const filteredStaff = useMemo(() => {
    const query = search.trim().toLowerCase();
    return staffList.filter((staff) => {
      if (statusFilter === "ACTIVE" && !staff.isActive) return false;
      if (statusFilter === "INACTIVE" && staff.isActive) return false;
      if (!query) return true;

      return (
        staff.name.toLowerCase().includes(query) ||
        staff.username.toLowerCase().includes(query) ||
        (staff.email && staff.email.toLowerCase().includes(query))
      );
    });
  }, [staffList, search, statusFilter]);

  const activeCount = staffList.filter((s) => s.isActive).length;
  const inactiveCount = staffList.length - activeCount;

  function openCreateModal() {
    setForm(EMPTY_FORM);
    setEditingStaff(null);
    setFormError(null);
    setModalMode("create");
  }

  function openEditModal(staff: StaffRecord) {
    setForm({
      name: staff.name,
      username: staff.username,
      email: staff.email || "",
      password: "",
    });
    setEditingStaff(staff);
    setFormError(null);
    setModalMode("edit");
  }

  function closeModal() {
    if (isSaving) return;
    setModalMode(null);
    setEditingStaff(null);
    setFormError(null);
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);
    setIsSaving(true);

    try {
      const isEdit = modalMode === "edit" && editingStaff;
      const endpoint = isEdit ? `/api/staff/${editingStaff.id}` : "/api/staff";
      const method = isEdit ? "PATCH" : "POST";

      const payload = isEdit
        ? {
            name: form.name.trim(),
            username: form.username.trim().toLowerCase(),
            email: form.email.trim(),
            ...(form.password ? { password: form.password } : {}),
          }
        : {
            name: form.name.trim(),
            username: form.username.trim().toLowerCase(),
            email: form.email.trim(),
            password: form.password,
          };

      const response = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        const firstFieldError = result.errors
          ? Object.values(result.errors as Record<string, string[]>)
              .flat()
              .find(Boolean)
          : null;
        setFormError(firstFieldError || result.message || "Gagal menyimpan data.");
        setIsSaving(false);
        return;
      }

      const saved: StaffRecord = result.data;
      if (isEdit) {
        setStaffList((prev) =>
          prev.map((item) => (item.id === saved.id ? saved : item))
        );
        setFeedback({
          type: "success",
          text: `Data staff "${saved.name}" berhasil diperbarui.`,
        });
      } else {
        setStaffList((prev) => [saved, ...prev]);
        setFeedback({
          type: "success",
          text: `Akun staff "@${saved.username}" berhasil ditambahkan.`,
        });
      }

      setModalMode(null);
      setEditingStaff(null);
    } catch {
      setFormError("Terjadi kesalahan jaringan. Silakan coba lagi.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleToggleActive(staff: StaffRecord) {
    setTogglingId(staff.id);
    setFeedback(null);

    try {
      const response = await fetch(`/api/staff/${staff.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !staff.isActive }),
      });

      const result = await response.json();
      if (!response.ok || !result.success) {
        setFeedback({
          type: "error",
          text: result.message || "Gagal mengubah status akun staff.",
        });
        return;
      }

      const updated: StaffRecord = result.data;
      setStaffList((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
      setFeedback({
        type: "success",
        text: updated.isActive
          ? `Akun "${updated.name}" telah diaktifkan kembali.`
          : `Akun "${updated.name}" telah dinonaktifkan.`,
      });
    } catch {
      setFeedback({
        type: "error",
        text: "Tidak dapat terhubung ke server.",
      });
    } finally {
      setTogglingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            Manajemen Akun Staff
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Atur akun kasir & teknisi yang dapat mengakses operasional konter.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-linear-to-r from-indigo-600 to-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-600/20 transition hover:from-indigo-500 hover:to-blue-500 active:scale-[0.98]"
        >
          <Plus className="h-4 w-4" />
          <span>Tambah Staff</span>
        </button>
      </div>

      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs transition hover:shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Total
            </p>
            <Users className="hidden h-4 w-4 text-indigo-500 sm:block" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {staffList.length}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs transition hover:shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600">
              Aktif
            </p>
            <UserCheck className="hidden h-4 w-4 text-emerald-500 sm:block" />
          </div>
          <p className="mt-2 text-2xl font-bold text-emerald-700">
            {activeCount}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs transition hover:shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Nonaktif
            </p>
            <UserX className="hidden h-4 w-4 text-slate-400 sm:block" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-700">
            {inactiveCount}
          </p>
        </div>
      </div>

      {feedback && (
        <div
          className={cn(
            "flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-sm font-medium shadow-xs animate-fade-in",
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-700"
          )}
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{feedback.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="rounded-lg p-1 hover:bg-black/5"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        <div className="flex flex-col gap-3 border-b border-slate-200/80 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama atau username..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-10 pr-3 text-sm text-slate-900 transition placeholder:text-slate-400 focus:border-indigo-600 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-600/10"
            />
          </div>

          <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1">
            {(["ALL", "ACTIVE", "INACTIVE"] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={cn(
                  "flex-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition sm:flex-none",
                  statusFilter === status
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                )}
              >
                {status === "ALL"
                  ? "Semua"
                  : status === "ACTIVE"
                    ? "Aktif"
                    : "Nonaktif"}
              </button>
            ))}
          </div>
        </div>

        {filteredStaff.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-500">
              <Users className="h-7 w-7" />
            </div>
            <p className="text-sm font-bold text-slate-900">
              {staffList.length === 0
                ? "Belum ada akun staff"
                : "Staff tidak ditemukan"}
            </p>
            <p className="mt-1 max-w-xs text-xs text-slate-500">
              {staffList.length === 0
                ? "Klik tombol Tambah Staff untuk membuat akun kasir atau teknisi pertama."
                : "Coba ubah kata kunci pencarian atau filter status."}
            </p>
          </div>
        ) : (
          <>
            <div className="divide-y divide-slate-200/80 md:hidden">
              {filteredStaff.map((staff) => (
                <div key={staff.id} className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={cn(
                          "flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white",
                          staff.isActive
                            ? "bg-linear-to-br from-indigo-500 to-blue-600"
                            : "bg-slate-400"
                        )}
                      >
                        {getInitials(staff.name) || "S"}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-slate-900">
                          {staff.name}
                        </p>
                        <p className="truncate text-xs text-slate-500">
                          @{staff.username}
                          {staff.email ? ` • ${staff.email}` : ""}
                        </p>
                      </div>
                    </div>
                    <span
                      className={cn(
                        "shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold",
                        staff.isActive
                          ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                          : "bg-slate-100 text-slate-600 ring-1 ring-slate-200"
                      )}
                    >
                      {staff.isActive ? "Aktif" : "Nonaktif"}
                    </span>
                  </div>

                  <p className="text-xs text-slate-400">
                    Dibuat {formatDateTime(staff.createdAt)}
                  </p>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => openEditModal(staff)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 active:scale-[0.98]"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      disabled={togglingId === staff.id}
                      onClick={() => handleToggleActive(staff)}
                      className={cn(
                        "inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition active:scale-[0.98] disabled:opacity-60",
                        staff.isActive
                          ? "border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
                          : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                      )}
                    >
                      {togglingId === staff.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : staff.isActive ? (
                        <UserX className="h-3.5 w-3.5" />
                      ) : (
                        <UserCheck className="h-3.5 w-3.5" />
                      )}
                      <span>{staff.isActive ? "Nonaktifkan" : "Aktifkan"}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200/80 bg-slate-50/80 text-[11px] uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-3.5 font-semibold">Staff</th>
                    <th className="px-5 py-3.5 font-semibold">Username</th>
                    <th className="px-5 py-3.5 font-semibold">Email</th>
                    <th className="px-5 py-3.5 font-semibold">Status</th>
                    <th className="px-5 py-3.5 font-semibold">Dibuat</th>
                    <th className="px-5 py-3.5 text-right font-semibold">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70">
                  {filteredStaff.map((staff) => (
                    <tr
                      key={staff.id}
                      className="transition hover:bg-indigo-50/30"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div
                            className={cn(
                              "flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white",
                              staff.isActive
                                ? "bg-linear-to-br from-indigo-500 to-blue-600"
                                : "bg-slate-400"
                            )}
                          >
                            {getInitials(staff.name) || "S"}
                          </div>
                          <span className="font-semibold text-slate-900">
                            {staff.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs text-slate-600">
                        @{staff.username}
                      </td>
                      <td className="px-5 py-3.5 text-slate-600">
                        {staff.email || "-"}
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold",
                            staff.isActive
                              ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                              : "bg-slate-100 text-slate-600 ring-1 ring-slate-200"
                          )}
                        >
                          <span
                            className={cn(
                              "h-1.5 w-1.5 rounded-full",
                              staff.isActive ? "bg-emerald-500" : "bg-slate-400"
                            )}
                          />
                          {staff.isActive ? "Aktif" : "Nonaktif"}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-500">
                        {formatDateTime(staff.createdAt)}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(staff)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 active:scale-95"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            disabled={togglingId === staff.id}
                            onClick={() => handleToggleActive(staff)}
                            className={cn(
                              "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition active:scale-95 disabled:opacity-60",
                              staff.isActive
                                ? "border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
                                : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                            )}
                          >
                            {togglingId === staff.id ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : staff.isActive ? (
                              <UserX className="h-3.5 w-3.5" />
                            ) : (
                              <UserCheck className="h-3.5 w-3.5" />
                            )}
                            <span>
                              {staff.isActive ? "Nonaktifkan" : "Aktifkan"}
                            </span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {modalMode && (
        <div
          onClick={closeModal}
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-[2px] animate-fade-in sm:items-center sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white shadow-2xl animate-modal-in sm:rounded-3xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <UserPlus className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {modalMode === "create"
                      ? "Tambah Akun Staff"
                      : "Edit Akun Staff"}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {modalMode === "create"
                      ? "Buat akses kasir & teknisi baru"
                      : "Perbarui profil atau reset password"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Tutup modal"
                className="rounded-xl p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6">
              {formError && (
                <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700 animate-fade-in">
                  {formError}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Nama Lengkap
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Contoh: Budi Santoso"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 transition focus:border-indigo-600 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-600/10"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Username
                  </label>
                  <input
                    type="text"
                    required
                    value={form.username}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        username: e.target.value.toLowerCase(),
                      })
                    }
                    placeholder="contoh: budi.kasir"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 transition focus:border-indigo-600 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-600/10"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Email{" "}
                    <span className="font-normal normal-case text-slate-400">
                      (opsional)
                    </span>
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="staff@konter.com"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 transition focus:border-indigo-600 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-600/10"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {modalMode === "create" ? "Password" : "Password Baru"}{" "}
                    {modalMode === "edit" && (
                      <span className="font-normal normal-case text-slate-400">
                        (kosongkan jika tidak diubah)
                      </span>
                    )}
                  </label>
                  <input
                    type="password"
                    required={modalMode === "create"}
                    minLength={6}
                    value={form.password}
                    onChange={(e) =>
                      setForm({ ...form, password: e.target.value })
                    }
                    placeholder="Minimal 6 karakter"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 transition focus:border-indigo-600 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-600/10"
                  />
                </div>

                <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={closeModal}
                    disabled={isSaving}
                    className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-linear-to-r from-indigo-600 to-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-600/20 transition hover:from-indigo-500 hover:to-blue-500 active:scale-[0.98] disabled:opacity-60"
                  >
                    {isSaving ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Menyimpan...</span>
                      </>
                    ) : modalMode === "create" ? (
                      "Simpan Staff"
                    ) : (
                      "Simpan Perubahan"
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
