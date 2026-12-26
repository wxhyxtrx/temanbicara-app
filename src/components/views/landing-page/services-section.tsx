import React from "react";
import Link from "next/link";
import Layouts from "@/components/shared/layouts";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Reveal } from "./reveal";
import { cardTitle, onDarkButton, outlineButton, sectionTitle } from "./styles";

const SERVICES = [
  {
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
    <section id="features" className="scroll-mt-20 py-16 md:py-[104px]">
      <Layouts>
        <Reveal>
          <h2 className={sectionTitle}>Dua cara untuk mulai bercerita</h2>
          <p className="mt-3 text-lg text-slate-600 dark:text-slate-300">
            Pilih sesuai yang kamu butuhkan sekarang. Kamu boleh mencoba keduanya.
          </p>
        </Reveal>

        <div className="mt-8 grid gap-5 md:mt-12 lg:grid-cols-[1.35fr_1fr] lg:gap-6">
          {SERVICES.map(({ title, description, facts, cta, deep }, i) => (
            <Reveal
              key={title}
              delay={i * 80}
              className={cn(
                "flex flex-col gap-5 rounded-[28px] border-[1.5px] p-6 md:p-10",
                deep
                  ? "rounded-bl-sm border-transparent bg-teal-900 dark:bg-[#0b2e2d]"
                  : "rounded-br-sm border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-900"
              )}
            >
              <div>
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
