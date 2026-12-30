import React from "react";
import Link from "next/link";
import { MessageCircle, Phone } from "lucide-react";
import Layouts from "@/components/shared/layouts";
import { Button } from "@/components/ui/button";
import { Reveal } from "./reveal";
import { primaryButton, sectionTitle } from "./styles";

const partnerLink = "font-bold text-teal-700 underline underline-offset-4 hover:text-teal-900 dark:text-teal-400 dark:hover:text-teal-200";

export default function StartSection() {
  return (
    <section id="start-now" className="bg-white py-20 md:py-28 lg:py-36 dark:bg-slate-900/40">
      <Layouts>
        <div className="relative flex flex-col gap-10 overflow-hidden rounded-[28px] border border-teal-200 bg-gradient-to-br from-teal-100/70 via-emerald-50 to-white p-6 shadow-sm md:p-12 lg:flex-row lg:items-center lg:justify-between lg:p-16 dark:border-teal-800/60 dark:from-teal-950/70 dark:via-slate-900 dark:to-slate-950">
          <div aria-hidden className="pointer-events-none absolute -right-20 -bottom-24 size-72 rounded-full border border-teal-300/60 dark:border-teal-700/40" />

          <Reveal className="relative flex flex-col items-start gap-6">
            <h2 className={sectionTitle}>Mulai dengan satu cerita</h2>
            <p className="text-lg text-slate-600 dark:text-slate-300">Tidak harus rapi, dan tidak harus lengkap.</p>
            <Button asChild className={primaryButton}>
              <Link href="/register">
                <MessageCircle className="size-5" aria-hidden />
                Mulai Konseling
              </Link>
            </Button>
            <p className="leading-loose text-slate-600 dark:text-slate-300">
              Ingin ikut membantu? Daftar sebagai{" "}
              <Link href="/register/counselor" className={partnerLink}>psikolog</Link> atau{" "}
              <Link href="/register/listener" className={partnerLink}>relawan</Link>.
            </p>
          </Reveal>

          {/* Nomor darurat sengaja tanpa animasi agar selalu langsung terlihat. */}
          <div
            id="darurat"
            className="relative flex scroll-mt-28 flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8 lg:w-[440px] lg:shrink-0 dark:border-slate-800 dark:bg-slate-900"
          >
            <h3 className="text-[22px] font-bold">Sedang dalam bahaya?</h3>
            <p className="text-slate-600 dark:text-slate-300">
              Jangan menunggu balasan chat. Telepon layanan krisis Kemenkes sekarang.
            </p>
            <a
              href="tel:119"
              className="flex min-h-11 w-fit items-center gap-3 rounded-lg font-poppins text-4xl font-bold text-rose-700 underline-offset-8 hover:underline dark:text-rose-300"
            >
              <Phone size={28} aria-hidden />
              119 ext. 8
            </a>
            <p className="text-slate-600 dark:text-slate-300">
              TemanBicara tidak tersambung langsung ke 119, jadi kamu tetap perlu menelepon.
            </p>
          </div>
        </div>
      </Layouts>
    </section>
  );
}
