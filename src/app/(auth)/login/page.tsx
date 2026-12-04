import { Suspense } from "react";
import { redirect } from "next/navigation";
import { ShieldCheck, Smartphone, Sparkles, Wrench } from "lucide-react";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { LoginForm } from "@/components/features/auth/LoginForm";

export default async function LoginPage() {
  const session = await getSession();
  if (session) {
    redirect("/dashboard");
  }

  const setting = await prisma.storeSetting.findUnique({
    where: { id: "default" },
    select: { storeName: true },
  });

  const storeName = setting?.storeName || "KelolaCell";

  const highlights = [
    {
      icon: Smartphone,
      title: "Kasir POS & Pelacakan IMEI",
      desc: "Jual aksesoris dan unit HP dengan jejak nomor IMEI yang akurat.",
    },
    {
      icon: ShieldCheck,
      title: "Restok Kolaboratif Aman",
      desc: "Staff catat barang masuk, Owner verifikasi HPP dan harga jual.",
    },
    {
      icon: Wrench,
      title: "Servis & Laba Bersih Otomatis",
      desc: "Pantau progres tiket servis hingga laporan profit bersih harian.",
    },
  ];

  return (
    <main className="grid min-h-screen bg-[#f4f6fa] lg:grid-cols-12">
      <section className="relative hidden overflow-hidden bg-slate-950 p-10 text-white lg:col-span-6 lg:flex lg:flex-col lg:justify-between xl:col-span-7 xl:p-14">
        <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-indigo-600/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-blue-500/20 blur-3xl" />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0)",
            backgroundSize: "24px 24px",
          }}
        />

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-linear-to-br from-indigo-500 to-blue-600 text-white shadow-lg shadow-indigo-500/30">
            <Smartphone className="h-5 w-5" />
          </div>
          <div>
            <p className="text-lg font-bold tracking-tight">{storeName}</p>
            <p className="text-xs text-slate-400">
              Internal Counter Operating System
            </p>
          </div>
        </div>

        <div className="relative z-10 max-w-lg space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-indigo-200 backdrop-blur-xs">
            <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
            <span>Satu sistem untuk kasir, stok IMEI, servis & keuangan</span>
          </div>
          <h2 className="text-3xl font-bold leading-tight tracking-tight xl:text-4xl">
            Kelola operasional konter HP lebih cepat, rapi, dan transparan.
          </h2>
          <p className="text-sm leading-relaxed text-slate-300">
            Dirancang khusus untuk alur kerja konter modern dengan pemisahan hak
            akses Owner dan Staff yang aman.
          </p>

          <div className="space-y-3 pt-2">
            {highlights.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-white/4 p-4 backdrop-blur-xs transition hover:bg-white/7"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-300">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-400">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <p className="relative z-10 text-xs text-slate-500">
          © {new Date().getFullYear()} {storeName}. Akses khusus internal.
        </p>
      </section>

      <section className="relative flex flex-col items-center justify-center px-4 py-10 sm:px-8 lg:col-span-6 xl:col-span-5">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-linear-to-b from-indigo-100/60 to-transparent lg:hidden" />
        <Suspense fallback={null}>
          <LoginForm storeName={storeName} />
        </Suspense>
      </section>
    </main>
  );
}
