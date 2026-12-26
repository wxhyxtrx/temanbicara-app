import React from "react";
import Link from "next/link";
import Layouts from "@/components/shared/layouts";
import { Button } from "@/components/ui/button";
import { ChatPreview } from "./chat-preview";
import { outlineButton, primaryButton } from "./styles";

export default function HeroSection() {
  return (
    <section id="hero" className="bg-teal-50 pt-8 pb-16 lg:pt-[72px] lg:pb-28 dark:bg-[#0d1b22]">
      <Layouts className="flex flex-col gap-11 lg:flex-row lg:items-center lg:gap-16 xl:gap-20">
        <div className="flex flex-1 flex-col gap-5 lg:gap-7">
          <h1 className="text-4xl font-bold leading-[1.25] tracking-tight text-balance md:text-5xl xl:text-[56px]">
            Ruang tenang untuk didengar, dipahami, dan pulih kembali
          </h1>
          <p className="max-w-[600px] text-lg leading-relaxed text-slate-600 dark:text-slate-300">
            Chat dengan psikolog klinis, atau curhat dulu ke relawan pendengar sebaya. Kamu boleh memakai nama samaran.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button asChild className={primaryButton}>
              <Link href="/register">Mulai Konseling</Link>
            </Button>
            <Button asChild className={outlineButton}>
              <a href="#cara-kerja">Lihat cara kerja</a>
            </Button>
          </div>
          <p className="text-slate-600 dark:text-slate-300">
            Izin praktik setiap psikolog diperiksa admin sebelum akunnya aktif.
          </p>
        </div>
        <ChatPreview />
      </Layouts>
    </section>
  );
}
