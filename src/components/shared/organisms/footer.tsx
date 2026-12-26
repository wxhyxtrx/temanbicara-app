import React from "react";
import Link from "next/link";
import { HeartPulse } from "lucide-react";
import Layouts from "../layouts";
import { Logo } from "@/components/shared/atoms/Logo";

const GROUPS = [
  {
    title: "Layanan",
    links: [
      ["Pilihan layanan", "/#features"],
      ["Cara kerja", "/#cara-kerja"],
      ["Privasi", "/#privasi"],
      ["Pusat bantuan", "/help-center"],
    ],
  },
  {
    title: "Bergabung",
    links: [
      ["Daftar pasien", "/register"],
      ["Mitra psikolog", "/register/counselor"],
      ["Relawan pendengar", "/register/listener"],
    ],
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-slate-950 pt-14 pb-10 text-slate-300">
      <Layouts>
        <div className="grid grid-cols-2 gap-10 lg:grid-cols-[1.6fr_1fr_1fr_1.5fr]">
          <div className="col-span-2 lg:col-span-1">
            <Logo variant="dark" showTagline size="lg" />
            <p className="mt-4 max-w-sm leading-relaxed">
              Tempat bercerita ke psikolog klinis atau relawan pendengar sebaya, lewat chat.
            </p>
          </div>

          {GROUPS.map(({ title, links }) => (
            <nav key={title} aria-label={title}>
              <h2 className="font-bold text-white">{title}</h2>
              <ul className="mt-2">
                {links.map(([label, href]) => (
                  <li key={href}>
                    <Link href={href} className="flex min-h-11 items-center transition-colors hover:text-teal-400 lg:min-h-9">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div className="col-span-2 lg:col-span-1">
            <h2 className="flex items-center gap-2 font-bold text-white">
              <HeartPulse size={18} aria-hidden className="text-rose-400" />
              Bantuan darurat
            </h2>
            <a
              href="tel:119"
              className="mt-4 block rounded-xl border border-slate-700 bg-slate-900 p-4 transition-colors hover:border-rose-400"
            >
              <span className="block text-sm text-rose-300">Hotline krisis Kemenkes RI</span>
              <span className="mt-1 block font-poppins text-xl font-bold text-white">119 ext. 8</span>
            </a>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-slate-800 pt-6 text-sm md:flex-row md:justify-between md:gap-8">
          <p>TemanBicara bukan pengganti layanan gawat darurat.</p>
          <p>© {new Date().getFullYear()} TemanBicara</p>
        </div>
      </Layouts>
    </footer>
  );
}
