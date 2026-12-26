import React from "react";
import Link from "next/link";
import Layouts from "@/components/shared/layouts";
import { Button } from "@/components/ui/button";
import { Reveal } from "./reveal";
import { primaryButton, sectionTitle } from "./styles";

const partnerLink = "font-bold text-teal-700 underline underline-offset-4 hover:text-teal-900 dark:text-teal-400 dark:hover:text-teal-200";

export default function StartSection() {
  return (
    <section id="start-now" className="py-[72px] md:py-28">
      <Layouts>
        <Reveal className="flex flex-col items-center gap-5 text-center">
          <h2 className={sectionTitle}>Mulai dengan satu cerita</h2>
          <p className="text-lg text-slate-600 dark:text-slate-300">Tidak harus rapi, dan tidak harus lengkap.</p>
          <Button asChild className={primaryButton}>
            <Link href="/register">Mulai Konseling</Link>
          </Button>
          <p className="leading-loose text-slate-600 dark:text-slate-300">
            Ingin ikut membantu? Daftar sebagai{" "}
            <Link href="/register/counselor" className={partnerLink}>psikolog</Link> atau{" "}
            <Link href="/register/listener" className={partnerLink}>relawan</Link>.
          </p>
        </Reveal>
      </Layouts>
    </section>
  );
}
