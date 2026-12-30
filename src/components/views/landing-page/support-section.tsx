import React from "react";
import Link from "next/link";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import Layouts from "@/components/shared/layouts";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Reveal } from "./reveal";
import { onDarkButton, outlineButton } from "./styles";

const POINTS = [
  "Sesi berlangsung online, bisa dari kamarmu",
  "Nama samaran bisa dipakai saat bercerita",
  "Bisa curhat ke relawan dulu sebelum ke psikolog",
];

const ACCESS = [
  ["Kamu dan pendampingmu", "Seluruh percakapan di ruang sesi."],
  ["Admin", "Potongan pesan paling panjang 100 karakter, hanya saat ada tanda bahaya."],
  ["Pengguna lain", "Tidak bisa membuka percakapanmu."],
];

export default function SupportSection() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-teal-900 via-teal-950 to-slate-950 py-20 text-white md:py-28 lg:py-36">
      <div aria-hidden className="pointer-events-none absolute top-0 right-1/4 size-96 rounded-full bg-teal-500/10 blur-3xl" />

      <Layouts className="relative flex flex-col gap-12 lg:flex-row lg:items-center lg:gap-20">
        <Reveal className="flex-1">
          <h2 className="text-[32px] font-bold leading-tight tracking-tight text-balance text-white md:text-5xl">
            Kamu Tidak Harus Menghadapi Semua Beban Sendirian
          </h2>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-teal-100/90">
            Lelah, cemas, dan hampa itu berat kalau disimpan sendiri. Pilih teman bicara yang kamu butuhkan sekarang.
          </p>
          <ul className="mt-8 space-y-4 text-teal-100">
            {POINTS.map((point) => (
              <li key={point} className="flex gap-3">
                <CheckCircle2 size={20} aria-hidden className="mt-0.5 shrink-0 text-emerald-400" />
                {point}
              </li>
            ))}
          </ul>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Button asChild className={onDarkButton}>
              <Link href="/register">Daftar sekarang</Link>
            </Button>
            <Button
              asChild
              className={cn(outlineButton, "border-teal-600 text-white hover:border-teal-300 hover:bg-white/10 dark:border-teal-600 dark:text-white")}
            >
              <Link href="/help-center">Pusat bantuan</Link>
            </Button>
          </div>
        </Reveal>

        <div id="privasi" className="scroll-mt-28 lg:w-[500px]">
          <Reveal
            delay={80}
            className="rounded-[28px] border border-teal-700/60 bg-gradient-to-b from-teal-800/50 to-teal-900/60 p-6 shadow-2xl md:p-9"
          >
            <div className="flex items-center gap-4 pb-6">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-teal-400/30 bg-teal-500/20 text-teal-200">
                <ShieldCheck size={24} aria-hidden />
              </span>
              <h3 className="text-[22px] font-bold leading-snug text-white">Siapa yang bisa membaca ceritamu</h3>
            </div>
            <dl>
              {ACCESS.map(([who, what]) => (
                <div key={who} className="border-t border-teal-100/20 py-4 last:pb-0">
                  <dt className="text-lg font-bold text-white">{who}</dt>
                  <dd className="mt-1 text-teal-100">{what}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </Layouts>
    </section>
  );
}
