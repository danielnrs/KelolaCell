import Link from "next/link";
import {
  ArrowRight,
  Boxes,
  CalendarDays,
  PackagePlus,
  ShieldCheck,
  ShoppingCart,
  Users,
  Wrench,
} from "lucide-react";
import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function DashboardPage() {
  const user = await requireAuth();
  const isOwner = user.role === "OWNER";

  const [
    activeStaffCount,
    totalProducts,
    pendingStockIns,
    activeRepairs,
    availablePhones,
  ] = await Promise.all([
    isOwner
      ? prisma.user.count({ where: { role: "STAFF", isActive: true } })
      : Promise.resolve(0),
    prisma.product.count({ where: { isActive: true } }),
    prisma.stockIn.count({ where: { status: "PENDING" } }),
    prisma.repairTicket.count({
      where: { status: { in: ["QUEUED", "IN_PROGRESS", "WAITING_PART"] } },
    }),
    prisma.phoneUnit.count({ where: { status: "AVAILABLE" } }),
  ]);

  const todayLabel = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  const stats = isOwner
    ? [
        {
          label: "Staff Aktif",
          value: activeStaffCount,
          hint: "Akun kasir & teknisi",
          icon: Users,
          iconBg: "from-indigo-500 to-blue-600 shadow-indigo-500/25",
          accent: "bg-indigo-600",
        },
        {
          label: "Verifikasi Barang Masuk",
          value: pendingStockIns,
          hint: "Menunggu input HPP",
          icon: PackagePlus,
          iconBg: "from-amber-500 to-orange-500 shadow-amber-500/25",
          accent: "bg-amber-500",
        },
        {
          label: "Master Produk Aktif",
          value: totalProducts,
          hint: `${availablePhones} unit HP tersedia`,
          icon: Boxes,
          iconBg: "from-emerald-500 to-teal-600 shadow-emerald-500/25",
          accent: "bg-emerald-500",
        },
        {
          label: "Servis Sedang Berjalan",
          value: activeRepairs,
          hint: "Antrean & pengerjaan",
          icon: Wrench,
          iconBg: "from-violet-500 to-purple-600 shadow-violet-500/25",
          accent: "bg-violet-600",
        },
      ]
    : [
        {
          label: "Servis Aktif",
          value: activeRepairs,
          hint: "Antrean & pengerjaan",
          icon: Wrench,
          iconBg: "from-violet-500 to-purple-600 shadow-violet-500/25",
          accent: "bg-violet-600",
        },
        {
          label: "Barang Masuk Pending",
          value: pendingStockIns,
          hint: "Menunggu verifikasi Owner",
          icon: PackagePlus,
          iconBg: "from-amber-500 to-orange-500 shadow-amber-500/25",
          accent: "bg-amber-500",
        },
        {
          label: "Produk Aktif",
          value: totalProducts,
          hint: "Aksesoris, HP & sparepart",
          icon: Boxes,
          iconBg: "from-emerald-500 to-teal-600 shadow-emerald-500/25",
          accent: "bg-emerald-500",
        },
        {
          label: "Unit HP Tersedia",
          value: availablePhones,
          hint: "Siap dijual di kasir",
          icon: ShoppingCart,
          iconBg: "from-indigo-500 to-blue-600 shadow-indigo-500/25",
          accent: "bg-indigo-600",
        },
      ];

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl bg-linear-to-br from-slate-900 via-[#111b33] to-indigo-950 p-6 text-white shadow-lg shadow-slate-900/10 sm:p-7">
        <div className="pointer-events-none absolute -right-12 -top-12 h-52 w-52 rounded-full bg-indigo-500/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 left-1/3 h-44 w-44 rounded-full bg-cyan-500/15 blur-3xl" />

        <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-indigo-100 backdrop-blur-xs">
                <ShieldCheck className="h-3.5 w-3.5 text-indigo-300" />
                <span>
                  {isOwner ? "Akses Penuh Owner" : "Akses Operasional Staff"}
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-300">
                <CalendarDays className="h-3.5 w-3.5 text-slate-400" />
                <span>{todayLabel}</span>
              </span>
            </div>

            <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
              Halo, {user.name}
            </h2>
            <p className="mt-1.5 max-w-xl text-sm text-slate-300">
              {isOwner
                ? "Pantau operasional konter, kelola akun staff, verifikasi HPP barang masuk, dan kontrol master produk dalam satu tempat."
                : "Siap melayani transaksi kasir, mencatat barang masuk dari supplier, dan memperbarui progres servis pelanggan."}
            </p>
          </div>

          {isOwner && (
            <Link
              href="/staff"
              className="group inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 shadow-md transition hover:bg-indigo-50 active:scale-[0.98]"
            >
              <Users className="h-4 w-4 text-indigo-600" />
              <span>Kelola Staff</span>
              <ArrowRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-indigo-600" />
            </Link>
          )}
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition duration-200 hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    {item.label}
                  </p>
                  <p className="mt-2.5 text-3xl font-bold tracking-tight text-slate-900">
                    {item.value}
                  </p>
                </div>
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br text-white shadow-md ${item.iconBg}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-4 flex items-center gap-2">
                <span className={`h-1.5 w-1.5 rounded-full ${item.accent}`} />
                <p className="text-xs font-medium text-slate-500">{item.hint}</p>
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
