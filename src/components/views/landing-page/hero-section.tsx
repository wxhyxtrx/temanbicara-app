import React from "react";
import Link from "next/link";
import { Award, Clock, HeartHandshake, ListOrdered, Lock, MessageCircle, ShieldCheck } from "lucide-react";
import Layouts from "@/components/shared/layouts";
import { Button } from "@/components/ui/button";
import { ChatPreview } from "./chat-preview";
import { Reveal } from "./reveal";
import { outlineButton, primaryButton } from "./styles";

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
      className="relative overflow-hidden bg-gradient-to-b from-teal-50 via-teal-50/40 to-white pt-8 pb-16 lg:pt-14 lg:pb-20 dark:from-teal-950/40 dark:via-slate-950 dark:to-slate-950"
    >
      {/* Satu cahaya lembut di belakang ruang chat, supaya mata tertuju ke sana. */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 right-0 size-[640px] rounded-full bg-teal-300/30 blur-3xl dark:bg-teal-600/15"
      />

      <Layouts className="relative">
        <div className="flex flex-col gap-11 lg:flex-row lg:items-center lg:gap-14 xl:gap-20">
          <div className="flex flex-1 flex-col gap-5 lg:gap-7">
            <h1 className="text-4xl font-bold leading-[1.22] tracking-tight md:text-5xl xl:text-[54px]">
              Ruang Tenang untuk Didengar, Dipahami, dan{" "}
              <span className="relative inline-block whitespace-nowrap text-teal-700 dark:text-teal-400">
                Pulih Kembali
                <svg
                  aria-hidden
                  className="absolute -bottom-2 left-0 h-3 w-full text-teal-300 dark:text-teal-500/50"
                  viewBox="0 0 100 12"
                  preserveAspectRatio="none"
                >
                  <path d="M0,8 Q50,0 100,8" stroke="currentColor" strokeWidth="4" fill="none" />
                </svg>
              </span>
            </h1>
            <p className="max-w-[600px] text-lg leading-relaxed text-slate-600 dark:text-slate-300">
              Chat dengan psikolog klinis, atau curhat dulu ke relawan pendengar sebaya. Kamu boleh memakai nama samaran.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button asChild className={primaryButton}>
                <Link href="/register">
                  <MessageCircle className="size-5" aria-hidden />
                  Mulai Konseling
                </Link>
              </Button>
              <Button asChild className={outlineButton}>
                <a href="#cara-kerja">
                  <ListOrdered className="size-5" aria-hidden />
                  Lihat cara kerja
                </a>
              </Button>
            </div>
            <p className="flex gap-2 text-slate-600 dark:text-slate-300">
              <ShieldCheck size={20} aria-hidden className="mt-0.5 shrink-0 text-teal-700 dark:text-teal-400" />
              Izin praktik setiap psikolog diperiksa admin sebelum akunnya aktif.
            </p>
          </div>
          <ChatPreview />
        </div>

        <Reveal className="mt-14 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:mt-20 lg:p-7 dark:border-slate-800 dark:bg-slate-900">
          <dl className="grid grid-cols-2 gap-x-4 gap-y-7 text-center md:grid-cols-4 md:gap-0 md:divide-x md:divide-slate-200 dark:md:divide-slate-800">
            {HIGHLIGHTS.map(({ icon: Icon, title, description }) => (
              <div key={title} className="md:px-4">
                <dt className="font-poppins text-2xl font-bold md:text-3xl">{title}</dt>
                <dd className="mt-1 text-sm text-slate-600 dark:text-slate-300">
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
