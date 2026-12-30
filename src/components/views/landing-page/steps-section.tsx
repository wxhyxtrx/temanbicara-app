import React from "react";
import { CalendarCheck, Coins, MessageCircle, UserPlus } from "lucide-react";
import Layouts from "@/components/shared/layouts";
import { Reveal } from "./reveal";
import { sectionTitle } from "./styles";

const STEPS = [
  { icon: UserPlus, title: "Daftar", description: "Pakai email atau Google. Nama samaran bisa diaktifkan di pengaturan." },
  { icon: Coins, title: "Isi koin", description: "Bayar lewat Midtrans dengan QRIS, VA, atau e-wallet." },
  { icon: CalendarCheck, title: "Pilih jadwal", description: "Lihat profil, tarif, dan ulasan, lalu ambil waktu yang kosong." },
  { icon: MessageCircle, title: "Mulai sesi", description: "Masuk ke ruang chat saat jadwalnya tiba." },
];

export default function StepsSection() {
  return (
    <section id="cara-kerja" className="scroll-mt-20 bg-slate-50 py-20 md:py-28 lg:py-36 dark:bg-slate-950">
      <Layouts>
        <Reveal>
          <h2 className={`${sectionTitle} md:text-center`}>Dari daftar sampai sesi pertama</h2>
        </Reveal>
        <ol className="mt-10 grid gap-5 sm:grid-cols-2 md:mt-12 lg:gap-6 lg:grid-cols-4">
          {STEPS.map(({ icon: Icon, title, description }, i) => (
            <li key={title}>
              <Reveal
                delay={i * 80}
                className="h-full rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:p-7 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-center justify-between">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-teal-700 text-white">
                    <Icon size={20} aria-hidden />
                  </span>
                  <span aria-hidden className="font-poppins text-xl font-bold text-slate-500 dark:text-slate-400">
                    {i + 1}
                  </span>
                </div>
                <h3 className="mt-6 text-xl font-bold">{title}</h3>
                <p className="mt-2 text-slate-600 dark:text-slate-300">{description}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </Layouts>
    </section>
  );
}
