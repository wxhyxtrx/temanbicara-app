import React from "react";
import { Phone } from "lucide-react";
import Layouts from "@/components/shared/layouts";
import { Reveal } from "./reveal";
import { cardTitle, sectionTitle } from "./styles";

const ACCESS = [
  ["Kamu dan pendampingmu", "Seluruh percakapan di ruang sesi."],
  ["Admin", "Potongan pesan paling panjang 100 karakter, hanya saat ada tanda bahaya."],
  ["Pengguna lain", "Tidak bisa membuka percakapanmu."],
];

export default function PrivacySection() {
  return (
    <section id="privasi" className="scroll-mt-16 bg-teal-900 py-16 md:py-[104px] dark:bg-[#0b2e2d]">
      <Layouts className="flex flex-col gap-10 lg:flex-row lg:items-center lg:gap-[88px]">
        <Reveal className="flex-1">
          <h2 className={`${sectionTitle} text-white`}>Siapa yang bisa membaca ceritamu</h2>
          <dl className="mt-6 md:mt-8">
            {ACCESS.map(([who, what]) => (
              <div key={who} className="border-t border-teal-100/20 py-4">
                <dt className="text-lg font-bold text-white">{who}</dt>
                <dd className="mt-1 text-teal-100">{what}</dd>
              </div>
            ))}
          </dl>
        </Reveal>

        {/* Nomor darurat sengaja tanpa animasi agar selalu langsung terlihat. */}
        <div
          id="darurat"
          className="flex scroll-mt-24 flex-col gap-4 rounded-[28px] rounded-bl-sm bg-white p-6 md:p-10 lg:w-[500px] dark:bg-slate-900"
        >
          <h3 className={cardTitle}>Sedang dalam bahaya?</h3>
          <p className="text-slate-600 dark:text-slate-300">
            Jangan menunggu balasan chat. Telepon layanan krisis Kemenkes sekarang.
          </p>
          <a
            href="tel:119"
            className="flex min-h-11 w-fit items-center gap-4 rounded-lg font-poppins text-4xl font-bold text-rose-700 underline-offset-8 hover:underline md:text-[40px] dark:text-rose-300"
          >
            <Phone size={28} aria-hidden />
            119 ext. 8
          </a>
          <p className="text-slate-600 dark:text-slate-300">
            Saat ada tanda bahaya di chat, admin dan pendampingmu diberi tahu. TemanBicara tidak tersambung langsung ke 119, jadi kamu tetap perlu menelepon.
          </p>
        </div>
      </Layouts>
    </section>
  );
}
