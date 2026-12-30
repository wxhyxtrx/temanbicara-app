import React from "react";
import Link from "next/link";
import { Brain, MessageSquareHeart } from "lucide-react";
import Layouts from "@/components/shared/layouts";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Reveal } from "./reveal";
import { cardTitle, onDarkButton, outlineButton, sectionTitle } from "./styles";

const SERVICES = [
  {
    icon: Brain,
    title: "Konsultasi dengan psikolog",
    description: "Untuk cemas, burnout, atau masalah yang ingin ditangani bersama ahlinya.",
    facts: [
      ["Durasi", "45 menit, bisa ditambah 10 menit"],
      ["Cara bicara", "Chat, gambar, dan pesan suara"],
      ["Biaya", "Tarif tampil di profil, dibayar dengan koin"],
    ],
    cta: "Cari psikolog",
    deep: true,
  },
  {
    icon: MessageSquareHeart,
    title: "Curhat ke relawan",
    description: "Untuk saat kamu hanya butuh didengarkan. Relawan menemani, bukan mendiagnosis.",
    facts: [
      ["Durasi", "Ruang aktif sampai 24 jam"],
      ["Bekal", "Panduan pertolongan pertama psikologis"],
      ["Biaya", "Tanpa koin"],
    ],
    cta: "Mulai curhat",
    deep: false,
  },
];

export default function ServicesSection() {
  return (
    <section id="features" className="scroll-mt-20 border-t border-slate-200/70 bg-white py-12 md:py-16 dark:border-slate-800 dark:bg-slate-900/60">
      <Layouts>
        <Reveal className="lg:flex lg:items-end lg:justify-between lg:gap-10">
          <h2 className={sectionTitle}>Dua cara untuk mulai bercerita</h2>
          <p className="mt-3 text-lg text-slate-600 lg:mt-0 lg:max-w-[420px] dark:text-slate-300">
            Pilih sesuai yang kamu butuhkan sekarang. Kamu boleh mencoba keduanya.
          </p>
        </Reveal>

        <div className="mt-6 grid gap-5 md:mt-8 lg:grid-cols-[1.35fr_1fr] lg:gap-6">
          {SERVICES.map(({ icon: Icon, title, description, facts, cta, deep }, i) => (
            <Reveal
              key={title}
              delay={i * 80}
              className={cn(
                "flex flex-col gap-5 rounded-[28px] border-[1.5px] p-6 shadow-sm md:p-8",
                deep
                  ? "rounded-bl-sm border-transparent bg-gradient-to-br from-teal-800 to-teal-950 dark:border-teal-800/60 dark:from-teal-900 dark:to-teal-950"
                  : "rounded-br-sm border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-900"
              )}
            >
              <div>
                <span
                  className={cn(
                    "mb-5 flex size-12 items-center justify-center rounded-xl border",
                    deep
                      ? "border-teal-400/30 bg-teal-500/20 text-teal-200"
                      : "border-teal-100 bg-teal-50 text-teal-700 dark:border-teal-800 dark:bg-teal-950/80 dark:text-teal-400"
                  )}
                >
                  <Icon size={24} aria-hidden />
                </span>
                <h3 className={cn(cardTitle, deep && "text-white")}>{title}</h3>
                <p className={cn("mt-3", deep ? "text-teal-100" : "text-slate-600 dark:text-slate-300")}>{description}</p>
              </div>
              <dl className="mt-auto">
                {facts.map(([label, value]) => (
                  <div
                    key={label}
                    className={cn(
                      "flex gap-4 border-t py-3",
                      deep ? "border-teal-100/20" : "border-slate-300 dark:border-slate-700"
                    )}
                  >
                    <dt className={cn("w-24 shrink-0 font-bold", deep && "text-white")}>{label}</dt>
                    <dd className={deep ? "text-teal-100" : "text-slate-600 dark:text-slate-300"}>{value}</dd>
                  </div>
                ))}
              </dl>
              <Button asChild className={cn(deep ? onDarkButton : outlineButton, "sm:self-start")}>
                <Link href="/register">{cta}</Link>
              </Button>
            </Reveal>
          ))}
        </div>
      </Layouts>
    </section>
  );
}
