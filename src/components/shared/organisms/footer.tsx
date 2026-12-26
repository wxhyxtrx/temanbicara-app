import React from "react";
import Link from "next/link";
import Layouts from "../layouts";
import { Logo } from "@/components/shared/atoms/Logo";

const LINKS = [
  ["Layanan", "/#features"],
  ["Cara kerja", "/#cara-kerja"],
  ["Privasi", "/#privasi"],
  ["Pusat bantuan", "/help-center"],
  ["Mitra psikolog", "/register/counselor"],
  ["Jadi relawan", "/register/listener"],
];

export default function Footer() {
  return (
    <footer className="border-t border-slate-300 bg-white py-10 dark:border-slate-700 dark:bg-background">
      <Layouts className="flex flex-col gap-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <Logo size="lg" />
          <nav aria-label="Tautan kaki halaman" className="flex flex-wrap gap-x-7 font-semibold text-slate-600 dark:text-slate-300">
            {LINKS.map(([label, href]) => (
              <Link key={href} href={href} className="flex min-h-11 items-center transition-colors hover:text-teal-700 dark:hover:text-teal-400">
                {label}
              </Link>
            ))}
          </nav>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          TemanBicara bukan pengganti layanan gawat darurat. Dalam keadaan bahaya, telepon{" "}
          <a href="tel:119" className="font-bold underline underline-offset-2">119 ext. 8</a>. © {new Date().getFullYear()} TemanBicara
        </p>
      </Layouts>
    </footer>
  );
}
