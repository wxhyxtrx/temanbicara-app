import React from "react";
import Layouts from "@/components/shared/layouts";
import { Reveal } from "./reveal";
import { sectionTitle } from "./styles";

const STEPS = [
  ["Daftar", "Pakai email atau Google. Nama samaran bisa diaktifkan di pengaturan."],
  ["Isi koin", "Bayar lewat Midtrans dengan QRIS, VA, atau e-wallet."],
  ["Pilih jadwal", "Lihat profil, tarif, dan ulasan, lalu ambil waktu yang kosong."],
  ["Mulai sesi", "Masuk ke ruang chat saat jadwalnya tiba."],
];

export default function StepsSection() {
  return (
    <section id="cara-kerja" className="scroll-mt-20 bg-teal-50 py-16 md:py-[104px] dark:bg-[#0d1b22]">
      <Layouts>
        <Reveal>
          <h2 className={sectionTitle}>Dari daftar sampai sesi pertama</h2>
        </Reveal>
        <ol className="mt-8 grid gap-7 sm:grid-cols-2 sm:gap-10 md:mt-14 lg:grid-cols-4">
          {STEPS.map(([title, description], i) => (
            <li key={title}>
              <Reveal delay={i * 80} className="flex gap-4 sm:flex-col sm:gap-5">
                <span
                  aria-hidden
                  className="flex size-11 shrink-0 items-center justify-center rounded-full rounded-bl-sm border-2 border-teal-700 bg-white font-poppins text-lg font-bold text-teal-700 dark:bg-slate-900 dark:text-teal-400"
                >
                  {i + 1}
                </span>
                <div>
                  <h3 className="text-xl font-bold">{title}</h3>
                  <p className="mt-2 text-slate-600 dark:text-slate-300">{description}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </Layouts>
    </section>
  );
}
