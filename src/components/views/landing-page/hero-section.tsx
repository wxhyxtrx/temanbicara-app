import React from "react";
import Link from "next/link";
import Layouts from "@/components/shared/layouts";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ChatPreview } from "./chat-preview";
import { primaryButton } from "./styles";

export default function HeroSection() {
  return (
    <section
      id="hero"
      className="relative overflow-hidden bg-gradient-to-b from-teal-50 via-teal-50/40 to-white pt-8 pb-10 lg:pt-16 lg:pb-14 dark:from-teal-950/40 dark:via-slate-950 dark:to-slate-950"
    >
      {/* Satu cahaya lembut di belakang ruang chat, supaya mata tertuju ke sana. */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 right-0 size-[640px] rounded-full bg-teal-200/30 blur-3xl dark:bg-teal-600/10"
      />

      <Layouts className="relative">
        <div className="flex flex-col gap-11 lg:flex-row lg:items-center lg:gap-14 xl:gap-20">
          <div className="flex flex-1 flex-col gap-5 lg:gap-7">
            <h1 className="text-[32px] font-semibold leading-[1.15] tracking-tight sm:text-5xl lg:text-[42px] xl:text-[58px]">
              <span className="block">Ruang tenang untuk</span>
              <span className="block">didengar, dipahami,</span>
              <span className="block text-teal-700 dark:text-teal-400">dan pulih kembali</span>
            </h1>
            <p className="text-lg leading-relaxed text-slate-600 xl:text-xl xl:leading-relaxed dark:text-slate-300">
              Cerita ke psikolog klinis atau relawan pendengar.
            </p>
            <Button asChild className={cn(primaryButton, "mt-2 h-14 px-8 text-lg sm:self-start")}>
              <Link href="/register">Mulai Konseling</Link>
            </Button>
          </div>
          <ChatPreview />
        </div>
      </Layouts>
    </section>
  );
}
