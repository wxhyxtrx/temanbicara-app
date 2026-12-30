import React from "react";
import Link from "next/link";
import { ArrowDown, Award, Clock, HeartHandshake, Lock } from "lucide-react";
import Layouts from "@/components/shared/layouts";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ChatPreview } from "./chat-preview";
import { Reveal } from "./reveal";
import { primaryButton } from "./styles";

const HIGHLIGHTS = [
  { icon: Award, title: "SIPPK", description: "Izin psikolog diperiksa admin" },
  { icon: HeartHandshake, title: "Sebaya", description: "Ada relawan pendengar" },
  { icon: Lock, title: "Anonim", description: "Boleh pakai nama samaran" },
  { icon: Clock, title: "Koin", description: "Bayar per sesi via Midtrans" },
];

export default function HeroSection() {
  return (
    <section
      id="hero"
      className="relative overflow-hidden bg-gradient-to-b from-teal-50 via-teal-50/40 to-white pt-12 pb-10 lg:pt-20 lg:pb-14 dark:from-teal-950/40 dark:via-slate-950 dark:to-slate-950"
    >
      {/* Satu cahaya lembut di belakang ruang chat, supaya mata tertuju ke sana. */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 right-0 size-[640px] rounded-full bg-teal-300/30 blur-3xl dark:bg-teal-600/15"
      />

      <Layouts className="relative">
        <div className="flex flex-col gap-14 lg:flex-row lg:items-center lg:gap-14 xl:gap-20">
          <div className="flex flex-1 flex-col gap-6 sm:items-center sm:text-center lg:items-start lg:gap-8 lg:text-left">
            <h1 className="text-[clamp(26px,8.5vw,32px)] font-semibold leading-[1.15] tracking-tight sm:text-5xl lg:text-[42px] xl:text-[58px]">
              <span className="block">Ruang tenang untuk</span>
              <span className="block">didengar, dipahami,</span>
              <span className="block text-teal-700 dark:text-teal-400">dan pulih kembali</span>
            </h1>
            <p className="max-w-[460px] text-lg leading-relaxed text-slate-600 xl:text-xl xl:leading-relaxed dark:text-slate-300">
              Chat dengan psikolog klinis, atau curhat dulu ke relawan pendengar sebaya.
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 sm:gap-x-7">
              <Button asChild className={cn(primaryButton, "h-14 w-auto px-6 sm:px-8 sm:text-lg")}>
                <Link href="/register">Mulai Konseling</Link>
              </Button>
              <a
                href="#cara-kerja"
                className="inline-flex min-h-11 items-center gap-1.5 font-bold text-teal-800 underline-offset-4 hover:underline dark:text-teal-300"
              >
                Lihat cara kerja
                <ArrowDown size={18} aria-hidden />
              </a>
            </div>
          </div>
          <ChatPreview />
        </div>

        <Reveal className="mt-14 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:mt-20 lg:p-8 dark:border-slate-800 dark:bg-slate-900">
          <dl className="grid grid-cols-2 gap-x-4 gap-y-8 text-center md:grid-cols-4 md:gap-0 md:divide-x md:divide-slate-200 dark:md:divide-slate-800">
            {HIGHLIGHTS.map(({ icon: Icon, title, description }) => (
              <div key={title} className="md:px-4">
                <dt className="font-poppins text-2xl font-bold md:text-3xl">{title}</dt>
                <dd className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                  <Icon size={16} aria-hidden className="mr-1.5 inline align-[-3px] text-teal-700 dark:text-teal-400" />
                  {description}
                </dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </Layouts>
    </section>
  );
}
